# Visual system — all the values

The values live in `pipeline/templates/_base.conf` (defaults) and in the presets that
override it. This is what they mean and what breaks if you change them.

## Canvas geometry

```
0        ── top edge
150      ── company name (top baseline)
418      ── top band rule              ┐
420      ── image start                │  the square image placed
1500     ── image end + rule           ┘  on the vertical canvas sits in here
1706     ── asset model / studio signature
1920     ── bottom edge
```

Horizontal margin: **170 px** for text and rules; the band rules are
`x=170 w=740`, so 170 + 740 = 910, and 1080 − 910 = 170 on the right too.
Everything is aligned on this margin. If you change it, change it in `OVL_MARGIN_X`
**and** in `BAND_X`/`BAND_W`, otherwise the alignment breaks.

`BAND_Y1`/`BAND_Y2` must follow the `y_offset` of `01-square-to-vertical.sh`:
top rule = offset − 2, bottom rule = offset + 1080.

## The card block

```
815   kicker
895   title
1005  divider rule (260 wide, centred)
1045  subtitle
```

The block sits slightly **above** the geometric centre (960): an optically
centred block of text sits higher than a mathematically centred one.

## Entrance timings

| Element | Delay | yacht preset | airbnb preset |
|---|---|---|---|
| Kicker | `KICKER_DELAY` | 0.0 | 0.0 |
| Title | `TITLE_DELAY` | 0.5 | 0.35 |
| Rule | `RULE_DELAY` | 0.9 | 0.65 |
| Subtitle | `SUBTITLE_DELAY` | 1.1 | 0.8 |
| Alpha rise | `FADE_IN` | 0.7 | 0.5 |

The last element comes in at `SUBTITLE_DELAY + FADE_IN`. The card must last
**at least** that long plus 1.2 s of reading: with the yacht values, 1.1 + 0.7 + 1.2
= 3.0 s minimum. `OPENING_DUR=3.2` is the minimum that works, not an arbitrary
default. A shorter card means a title that builds up and vanishes.

## Opacity

| Element | yacht | Why |
|---|---|---|
| Card title | 0.94 | not 1.0: full white on a dark background "burns" |
| Kicker | 0.50 | it has to be read after the title, not before |
| Subtitle | 0.46 | information, not announcement |
| Company name (overlay) | 0.58 | on screen for the whole film: any stronger and it tires |
| Asset model | 0.42 | the most understated: it's a fact, not a title |
| Studio signature | 0.55 | |
| Rules | 0.20-0.22 | useful range 0.14-0.35. Above that, they become a line |
| **Watermark** | **0.13** | **calibrated. Don't raise it** |

## Why the watermark is at 13%

At 13% white on a video frame the text is below the attention threshold: in
normal viewing you don't see it. But it's **inside the image**, not in a corner: to
remove it you'd have to rebuild the centre of the frame, that is, ruin it. It's a
protection against reuse of the demo without a commission, not branding.

If you raise it, it becomes a logo. A logo in the middle of a sales video takes
space away from the asset — which is the only thing the buyer should be looking at.

## Changing something without breaking anything

1. Edit `_base.conf` only for changes that apply **to all** sectors.
2. For a single sector, override in the preset (`yacht.conf`, `airbnb.conf`).
3. For a test, create a file in `proposals/` that sources `_base.conf` and changes
   only the relevant lines. Don't duplicate the whole file.
4. After every change render a proof and **look at it on the phone**:

```bash
pipeline/ffmpeg/font-proof.sh <preset> /tmp/test.png
```
