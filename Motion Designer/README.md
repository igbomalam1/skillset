# Motion Designer

Motion graphics videos from a one-line outline, made by Claude Code or Codex on your computer.

You say what the video is for. It decides the rest and shows you a storyboard that plays the real
video in your browser. Flip anything in one tap (style, format, length, font, colour, sound), edit the
words, leave notes, then press **Approve and render**. About a minute later you have the MP4.

## What it does

- **Decides, doesn't interrogate.** Style, format, length, scenes, the words on screen, fonts, colours
  and sound, from your sentence. It asks one question at most, and only when it can't find your product.
- **Seven styles.** Kinetic (poster type that moves to a beat), Keynote (the Apple-style product film),
  Aura (soft light and glass), Paper (playful, colourful), Terminal (for dev tools), Data (charts that
  draw), Story (illustrated people acting your story out).
- **Real hardware.** Your screenshots and screen recordings on a real iPhone, MacBook, Studio Display
  or iPad.
- **Its own soundtrack.** Warm music composed for each video in its style (electric piano, plucks, soft
  drums, never shrill), cuts on the beat, soft sound effects. All synthesized: nothing to license.
- **Checked before you see it.** Letters that clip or touch are fixed, every line stays up long enough
  to read, and the sound is measured.
- **From a website.** Give it a URL and it takes the screenshots, logo, colours and words.
- **Every format.** 16:9, 9:16, 1:1, 4:5, from the same plan.
- **One sentence to change it.** "Make it 15 seconds", "calmer", "vertical for TikTok".

## Install

Open this folder in Claude Code or Codex and type `hi`, or run `node install.mjs`.
It copies the skill to `~/.claude/skills/motion-designer` (and `~/.agents/skills/motion-designer`
for Codex) and runs `scripts/doctor.mjs`, which renders a test video.

The renderer is HyperFrames (Apache-2.0, by HeyGen), fetched with npx on first use.
Fonts: SIL Open Font License. Icons: Lucide (ISC).

## Uninstall

Delete `~/.claude/skills/motion-designer` and `~/.agents/skills/motion-designer`.
