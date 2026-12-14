---
name: video-storyboard
description: Before editing someone's existing footage, proposes the edit scene by scene on an interactive storyboard page (a frame from every scene, what's said, what's happening, what Claude will do and why), lets the person change any of it and add notes, then edits from the approved storyboard. ALWAYS use this skill when someone gives a video they shot and wants it edited — "edit this video", "make this a reel", "cut this down", "polish my talking head", "add titles / captions / zooms to this clip", "do what I say in it", "here's my video, make it good", a .mov or .mp4 from their phone, an interview, a vlog, a podcast clip, a selfie video. Also when the person says the edits out loud in the footage ("zoom in here", "big text"). Skip it only for a tiny one-off change ("just add captions", "trim the first 2 seconds") or when the person says to skip the storyboard.
---

# Video storyboard — propose, let them edit it, then cut

Someone hands you a video. Don't start editing blind and don't dump a wall of
text in the chat. Look at it, split it into scenes, and put the proposal on a
page they can read in ten seconds and change in place: a frame from every scene,
what's said, what's happening, what you'll do, and why. They edit any line,
leave notes, click **Approve and edit**. Then you edit from what they approved.

**The script is `storyboard.mjs`, next to this file** (installed:
`~/.claude/skills/video-storyboard/storyboard.mjs`; Windows:
`%USERPROFILE%\.claude\skills\video-storyboard\storyboard.mjs`). It has no
dependencies: Node 18+ and ffmpeg. Below, `SB` means that path.

## The workflow

### a. Look before proposing

1. **Probe it:** duration, size, fps, and rotation. Phone video is often stored
   sideways with a rotation flag; the real orientation is after rotation.
   ```bash
   ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate:stream_side_data=rotation -show_entries format=duration -of json "$VIDEO"
   ```
2. **Transcribe it with word times**, the same way `talking-head-recut` does:
   ```bash
   ffmpeg -y -i "$VIDEO" -vn -acodec libmp3lame -q:a 2 "$WORK/audio.mp3"
   npx hyperframes transcribe "$WORK/audio.mp3" -d "$WORK" --json --model small.en
   ```
   `transcript.json` is a flat array of `{text, start, end}`. Fix obvious
   mishearings in place and keep the times (Whisper hears "Claude Code" as
   "cloud code" and "prompt" as "problem").
3. **Read what they say.** People often direct the edit on camera: "zoom in
   here", "big text", "make it warmer", "cut this bit". Those are instructions,
   timed to the word. Every one of them becomes a plan in the storyboard.
4. **Look at frames** (a contact sheet is enough) so "what's happening" is
   true: framing, gestures, light, anything in the way.

### b. Split it into scenes

Cut at meaningful beats, not at a fixed interval: the hook, a change of topic,
an on-camera instruction, a reveal, the call to action, the ending. Usually
**4 to 8 scenes for a 30–60 s clip**. Each scene starts and ends on word
boundaries from the transcript. If the take has a dead tail or a false start,
the first or last scene's times already leave it out.

### c. Write `storyboard.json`

Put it in a work folder next to the edit (not inside the skill folder).

```json
{
  "video": "/abs/path/to/clip.mov",
  "title": "A free skill that edits your video as you say it",
  "direction": "9:16 reel, 1080×1920, ending at 36.9 s. Clean white reel captions, one line at a time, key words in gold (#FFC978). One serif moment only.",
  "scenes": [
    {
      "id": 1,
      "start": 0,
      "end": 5.6,
      "say": "I'm giving out for free this skill for Claude Code…",
      "happening": "Leaning in from an armchair, small mic in hand. Soft window light, straight to camera.",
      "plan": "Reel captions from the first word, low third. FREE and Claude Code in gold. No other effects yet.",
      "why": "The offer lands in the first two seconds, and a clean open makes every change after it read.",
      "frame": "",
      "note": ""
    }
  ]
}
```

- `title`: what the video is, in a few words. `direction`: format, canvas,
  overall look, caption style, transcript fixes. One paragraph.
- `say`: what's said in that scene, shortened if long (end with … ).
- `happening`: one or two lines on what's on screen.
- `plan`: **concrete**: the zoom amount and when ("1× → 1.35× on 'zoom', 0.8 s
  ease"), the exact text and its font, the grade, the caption style, the cut
  time. Never "add some energy".
- `why`: what it brings out. One line.
- `note`: always `""`. That's the person's field.
- Optional `frameAt`: the second to take the picture from, when the middle of
  the scene isn't the moment (the gesture, the peak).
- **Two lines per field at most.** The page is read, not studied.

### d. Pull the frames

```bash
node "$SB" frames storyboard.json
```

One JPEG per scene, 540 px wide, from the middle of the scene (or `frameAt`),
into `frames/` beside the JSON. It fills in each `frame`, the clip `duration`
and the `frameSize`. Look at the frames: if one catches a blink or a blur, set
`frameAt` and run it again.

### e. Open the review page

```bash
node "$SB" open storyboard.json
```

It starts a small server on `127.0.0.1` (port 4747 or the next free one) and
opens the browser. **It blocks until the person approves**, so run it in the
background and tell them, in one line, what to do:

> "The storyboard is open in your browser. Change anything, add notes, then
> click **Approve and edit**. I'll start as soon as you do."

- Every edit saves into `storyboard.json` as they type (`plan`, `why`, `note`,
  and the `direction`).
- On **Approve and edit**, the file gets `"approved": true`, `approvedAt`, and
  `changes` (a list of what they changed and every note), the page shows
  "Approved. Back in Claude Code, it's editing now.", and the command prints
  the same summary and **exits 0**. That exit is your signal to go.
- `--no-open` only prints the link (for a remote machine or when the browser
  doesn't open by itself); give the person the link. `--port N` picks the port.
- If they close the tab, the link still works while the command runs. Ctrl+C
  stops it with exit code 130; their edits so far are kept.
- Opening an already approved storyboard starts a new round: `approved` goes
  back to false.

### f. Edit from the approved storyboard

Re-read `storyboard.json`. **The person's version is the brief now, and it
wins**: an edited `plan` replaces yours, a `note` is an instruction for that
scene, an edited `direction` changes the whole piece. Don't quietly keep your
first idea.

Then build the edit with the rest of the pack:
- Talking head, interview, selfie video: the HyperFrames
  **`talking-head-recut`** route (read `~/.claude/skills/hyperframes/SKILL.md`
  first; it routes there), with **`embedded-captions`** for reel captions and
  **`captions-overlay`** for where they sit (an overlay, never a reserved band;
  rail first, embeds scarce). Zooms and punch-ins: `hyperframes-keyframes`.
  Load `motion-doctrine` before animating.
- AI clips to join into one film: `video-editing-ffmpeg`, and
  `titling-and-typography` for the cards.

Each scene's `start`/`end` are your timeline; each `plan` is a cue on it.
Render, look at the result against every scene's plan and note, then show it.

### g. If a note is unclear, ask once

One short question covering everything unclear ("Scene 4 says 'less orange':
do you want the warm grade halved, or dropped?"). Don't re-propose the whole
storyboard, and don't reopen the page for a small answer. Reopen it only if
the person asks for a new round or the plan changed a lot.

### h. When to skip the storyboard

- A tiny one-off change: "just add captions", "trim the first 2 seconds",
  "make it 9:16". Do it directly.
- The person says skip it, or "just do it".
- Not existing footage: a video made from scratch from a link or a brief goes
  straight to `hyperframes`.

## Writing a good storyboard

- **Their words first.** If they asked for something on camera, that scene's
  plan does exactly that, at the word they said it.
- **Specific numbers.** Zoom factors, seconds, fonts, colours, durations.
- **One idea per scene.** If a scene needs two big moves, it's two scenes.
- **Say what you'll leave alone.** "No new effects; the warm look stays" is a
  plan too, and it tells them you thought about it.
- **End clean.** Name the cut point and how it ends (a 0.4 s fade, a hard cut
  on the last word).

## If something goes wrong

| Problem | Fix |
|---|---|
| "ffmpeg isn't installed" | Mac: `brew install ffmpeg-full`; Windows: `winget install Gyan.FFmpeg`; Linux: the distro's `ffmpeg`. |
| Port busy with `--port` | Leave `--port` out; it finds a free one. |
| The page says "This page needs its key" | Use the full printed link; it ends in `?t=…`. |
| The page says the server isn't running | Run `open` again and use the new link. |
| Frames look sideways | Your ffmpeg is very old; update it (frames follow the phone's rotation). |
