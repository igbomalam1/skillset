# ffmpeg recipes — the pipeline, command by command

All the scripts live in `pipeline/ffmpeg/` and source `lib.sh`, which defines
the canvas constants and the helpers. This is the *why* of every parameter: if you have to
step outside the scripts and write a filter by hand, start here.

Encoding flags shared by all outputs:

```
-c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -movflags +faststart -r 24
```

---

## 1. From Kling's square to the vertical canvas

**The problem.** Kling 3.0 ignores `aspect_ratio: 9:16` and returns
**960×960** clips. It isn't a bug you can work around from the prompt: it has to be solved in the edit.

**Why not crop.** Going from 960×960 to 9:16 throws away half the width. On a
boat interior that means losing the subject.

**Why not black bars.** Two black bands on a reel read as "badly shot video
that got reformatted". Blurred bands read as a format choice.

```
[0:v]split=2[a][b];
[a]scale=1920:1920:force_original_aspect_ratio=increase,crop=1080:1920,
   gblur=sigma=60,eq=brightness=-0.52:saturation=0.28:contrast=0.85,
   colorbalance=bs=0.18:bm=0.06[bg];
[b]scale=1080:1080:flags=lanczos,eq=saturation=1.06:contrast=1.03[fg];
[bg][fg]overlay=0:420:format=auto,format=yuv420p,fps=24[v]
```

| Parameter | Why |
|---|---|
| `split=2` | one decode, two uses: background and foreground |
| `gblur=sigma=60` | below 40 the background stays readable and distracts; above 80 it becomes a flat smear |
| `brightness=-0.52` | the background has to sit *behind*. Without it, it competes with the image |
| `saturation=0.28` | almost desaturated: the colour stays only in the centre |
| `colorbalance=bs=0.18:bm=0.06` | pushes the shadows towards blue — ties the background to the midnight blue of the cards |
| `scale=1080:1080:flags=lanczos` | lanczos and not bicubic: on 960→1080 the difference at the edges shows |
| `eq=saturation=1.06:contrast=1.03` | a minimal touch on the foreground, to lift it off the dulled background |
| `overlay=0:420` | image from y=420 to y=1500. The band rules at 418 and 1500 close it |
| `fps=24` | normalises before the concatenation |

```bash
pipeline/ffmpeg/01-square-to-vertical.sh in.mp4 out.mp4 [y_offset]
```

---

## 2. Trimming the unstable frames — MANDATORY

Generative models have shaky starts and endings: in the first and last
frames the model settles in, and it shows as a micro-jolt. Across 5
concatenated clips that's 10 jolts that read, all together, as "AI video".

Trimming 4 frames per side (at 24 fps = 0.167 s) removes them.

```bash
ffmpeg -ss 0.167 -t <duration-0.334> -i in.mp4 -an <encoding-flags> out.mp4
```

```bash
pipeline/ffmpeg/02-trim-unstable.sh in.mp4 out.mp4 [n_frames]
```

The script reads the duration with `ffprobe` and works out `-t` by itself. `-ss` before
`-i` is still frame-accurate when re-encoding.

**Never skip it.** It's the step with the best ratio of cost (zero) to
payoff (high) in the whole pipeline.

---

## 3. Clips with judder or micro-stutter

`setpts` alone **duplicates** frames: the clip slows down but the judder stays,
it even gets longer. `minterpolate` **synthesises** the missing frames by estimating the
motion between one frame and the next.

```
setpts=PTS*<factor>,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1
```

| Parameter | What it does |
|---|---|
| `mi_mode=mci` | motion-compensated interpolation, not simple blending |
| `mc_mode=aobmc` | adaptive overlapped block MC: fewer artefacts on moving edges |
| `vsbmc=1` | variable-size block MC: smaller blocks where the motion is complex |

Factor 1.0 = smoothing only. 1.15 = 15% slower. Above 1.4 the artefacts
show; better to regenerate the clip.

```bash
pipeline/ffmpeg/03-retime-minterpolate.sh in.mp4 out.mp4 [factor]
```

**It's slow.** Only on the clips that need it, never on the whole batch.

---

## 4. Concatenation with crossfade

```
[v0][v1]xfade=transition=fade:duration=0.4:offset=<O1>[x1];
[x1][v2]xfade=transition=fade:duration=0.4:offset=<O2>[x2];
```

**The offsets are cumulative.** `xfade` doesn't shift the timeline: the offset is the
absolute point, on the chain built so far, where the crossfade begins.

```
offset_1 = duration_clip1 - T_1
offset_n = offset_(n-1) + duration_clip_n - T_n
```

where `duration_clip_n` is the duration of the clip **added in the previous round**, not
the next one. Getting this index wrong is the no.1 mistake: it produces an edit that
overlaps or has a black gap towards the end.

| Join | T |
|---|---|
| between clips | **0.4** |
| into/out of the title or end card | **0.7 – 0.8** |

The card needs more time because there the eye has to read, not follow.

Before every `xfade`, normalise:
`settb=AVTB,fps=24,scale=1080:1920:flags=lanczos,setsar=1,format=yuv420p`.
Without `settb=AVTB` two clips from different models have different timebases and the cuts
land in the wrong place.

```bash
pipeline/ffmpeg/04-concat-xfade.sh out.mp4 title-card.mp4 0.8 c1.mp4 0.4 c2.mp4 0.8 end-card.mp4
```

---

## 5. Title and end cards

See the `titling-and-typography` skill. In short: solid background + lines that
come in staggered over time.

```bash
pipeline/ffmpeg/05-title-card.sh out.mp4 --preset yacht --dur 3.2 \
  --kicker "AMALFI COAST" --title "BLUE HARBOUR YACHTS" --subtitle "Cruiser 50 · SEA BREEZE"
```

---

## 6. Persistent overlay

Apply it **to the already concatenated edit**, not to the single clips: that way the
text stays still through the crossfades instead of fading with them.

```bash
pipeline/ffmpeg/06-title-overlay.sh in.mp4 out.mp4 --preset yacht \
  --company "BLUE HARBOUR YACHTS" --asset "Cruiser 50 · SEA BREEZE" \
  --signature "{{YOUR_NAME}}" --watermark "{{BRAND}}"
```

---

## 7. Music

The edit doesn't need generated music: it needs a track with a **commercial
licence**, otherwise the client gets hit with a content claim when they publish.
Tracks go in `assets/music/` with the licence file next to them.

```bash
ffmpeg -y -i film.mp4 -i "assets/music/track.mp3" \
  -filter_complex "[1:a]afade=t=in:st=0:d=1.2,afade=t=out:st=<end-1.5>:d=1.5,volume=0.85[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest film_music.mp4
```

`-shortest` cuts the track to the length of the video. The audio fade-out
must finish **before** the end of the video, not together with it.

---

## 8. 16:9 export from the same edit

Don't regenerate: derive it from the vertical.

```bash
ffmpeg -y -i film.mp4 -vf "crop=1080:608:0:656,scale=1920:1080:flags=lanczos" \
  -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -movflags +faststart film_16x9.mp4
```

`crop` at y=656 takes the central strip of the image (which sits between 420 and 1500).
**Careful:** the 16:9 crop cuts off the overlay text at the top and bottom.
The horizontal version needs a dedicated overlay pass with the text
repositioned — don't deliver a 16:9 with the signature cut in half.

---

## Mistakes that cost an afternoon

| Symptom | Cause |
|---|---|
| `No such filter: 'drawtext'` | ffmpeg build without libfreetype → `brew install ffmpeg-full` |
| The `drawtext` filter won't run and the error mentions a strange character | apostrophe in the text. Use `dt_safe` |
| The font's "Light" comes out Regular | variable font: libfreetype uses the default instance. You need the static instance |
| Edit with a black gap towards the end | xfade offsets calculated with the wrong clip |
| Cuts in the wrong place between clips from different models | `settb=AVTB` is missing |
| The video won't play on WhatsApp | `-pix_fmt yuv420p` is missing |
| The video only starts once fully downloaded | `-movflags +faststart` is missing |
| Title cut at the edges | spaced serif too wide: see the `MAX_TEXT_W` guard |
