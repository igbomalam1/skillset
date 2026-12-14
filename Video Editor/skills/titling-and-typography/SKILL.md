---
name: titling-and-typography
description: The typographic and titling system for sales videos — title and end cards, persistent overlay, rules, watermark, choosing and pairing fonts by sector. ALWAYS use this skill when the talk is about text on video, titles, title cards, opening titles, idents, name supers, lower thirds, on-screen lettering, fonts, typography, typefaces, letter spacing, watermark, signature, logo on the video, text colour, "how do I put the client's name on the video", or when designing or touching up the graphic look of an edit. Applies both to the yacht sector and to Airbnb and short lets.
---

# Titling and typography

Text on a sales video isn't decoration: it's the part that tells the
buyer there's a studio behind it and not a cousin with CapCut. That's why the
system is **defined once and reused**, not improvised on every edit.

The system lives in `pipeline/templates/`. Presets are passed to the scripts:

> **Where everything lives:** the workspace is `~/.video-editor/` (Windows: `%USERPROFILE%\.video-editor\`). Every path below is relative to it: scripts in `~/.video-editor/pipeline/ffmpeg/`, presets in `~/.video-editor/pipeline/templates/`, fonts in `~/.video-editor/assets/fonts/`. Run the scripts with bash. They need an ffmpeg with the drawtext filter: on a Mac, `brew install ffmpeg-full`.

```bash
pipeline/ffmpeg/05-title-card.sh out.mp4 --preset yacht --title "..." 
pipeline/ffmpeg/06-title-overlay.sh in.mp4 out.mp4 --preset airbnb --company "..."
```

Don't write `drawtext` by hand: you'd change the system without noticing.

## Non-negotiable rules

1. Image-to-video only. 2. Zero alterations to the asset. 3. Never photos from the internet.
4. **AI disclosure always**, and for titling this means one precise
thing: the statement goes on the **end card**, not hidden in a corner.
5. Credits preflight. 6. No fenders/lines/cables in an "at anchor" clip.
7. **Text and names on board stay identical and legible** — this applies to
titling too: never cover the boat's name with a lower third.

## Current system — yacht sector

It's the `yacht` preset (which matches `_base.conf`). It's the one in production today.

| Element | Value |
|---|---|
| Font | Poppins Light |
| Card colour | `0x0E1A24` — deep midnight blue |
| Divider rules | `drawbox` 1-2 px tall, white at 14-35% |
| Bands | rules at `y=418` and `y=1500`, `x=170 w=740` |
| Company name | centred at the top, 27 px, white 58% |
| Asset model | bottom left, 23 px, 42% |
| Studio signature | bottom right, 23 px, 55% |
| Watermark | centre, 52 px, white **13%** |

**The bands at 418 and 1500 aren't decorative:** they close exactly the square
image placed on the vertical canvas (overlay at `y=420`, so 420–1500). If
you change the `y_offset` in `01-square-to-vertical.sh`, change `BAND_Y1/Y2` too.

**The 13% watermark is calibrated, not approximate.** It's invisible in normal
viewing and impossible to remove without ruining the frame. Don't raise it "so it
shows better": at that point it becomes a logo, and a logo on a sales video
takes space away from the asset.

## The two levers that do the work

### Letter spacing
ffmpeg **doesn't support letter-spacing**. You get it by inserting spaces by hand:

```
B L U E   H A R B O U R   Y A C H T S
```

The `spaced` helper in `lib.sh` does it, and the presets have a `*_SPACED` flag per
line. It's for uppercase titles and kickers; **never on running text**,
where it becomes unreadable.

### Staggered entrances
The title **builds up, it doesn't appear.** Each line comes in 0.4-0.6 s after the
previous one, with a 0.7 s alpha rise:

```
alpha='min(1,max(0,(t-<delay>)/0.7))'
```

`min`/`max` clamp the expression between 0 and 1: without them, alpha keeps growing
past 1 and ffmpeg behaves unpredictably.

Entrance order: kicker → title → rule → subtitle. It's the order in
which the eye reads, and reading the context first and then the name makes the
card feel longer than it is.

## The width guard

A serif title with manual spacing **runs off the canvas**: "THE LEADING
YACHTS" in Cormorant at 82 px measures 1154 px on a 1080 canvas. It isn't an edge
case, it's the norm — serifs are much wider than sans at the same size.

`05-title-card.sh` measures the text before drawing it (test render +
`cropdetect`, because ffmpeg doesn't expose font metrics) and shrinks the size
until it fits inside `MAX_TEXT_W` (default 920 px). A smaller size is
always better than a title cut at the edges.

## Two sectors, two registers

|  | **yacht** | **airbnb** |
|---|---|---|
| Register | slow, minimal | warm, bright, faster pace |
| Background | `0x0E1A24` midnight blue | `0x1C1712` warm brown |
| Typeface | editorial serif or geometric sans Light | geometric sans, Regular weight |
| Title spacing | yes | no |
| Entrance | 0.7 s, delays 0 / 0.5 / 1.1 | 0.5 s, delays 0 / 0.35 / 0.8 |
| Text opacity | lower (0.42-0.58) | higher (0.48-0.62) |

It isn't taste: it's the buyer. Someone buying a half-million boat reads
restraint as seriousness. Someone booking three nights reads restraint as "cold".
A fast TikTok pace on the yacht reads as unserious; midnight blue
on the Airbnb reads as a funeral.

## Choosing fonts

**Poppins works but it's generic**: it's a neutral geometric, the same as
thousands of brands. For the yacht segment a serif with strong stroke contrast is
a better fit.

The fonts are in `assets/fonts/` (**static** instances — libfreetype uses
the default instance of variable fonts, so a "Light" would render as
Regular). All OFL-1.1, commercial use allowed: see `assets/fonts/LICENSES.md`.

The three pairing proposals, with the rendered proofs and the reasoning
behind each one, are in **`references/font-pairings.md`**. They're ready as
presets in `pipeline/templates/proposals/`: you can try them in one command.

## The `example` preset — and how to build a preset tailored to a client

`example-16x9.conf` and `example-9x16.conf` are the first case where the
typography **isn't our choice**: it follows the architect's dossier,
because the video and the project PDF have to read as the same work.

The method, reusable on any client that already has its own identity:

1. **Read the real fonts from their material**, not by eye: `pdffonts file.pdf`
   tells you exactly what they used.
2. **Check whether you can use it.** Here the title was `DharmaGothicE-Light`:
   commercial, not installed, embedded as a subset in the PDF. You don't
   use it and you don't extract it — you replace it with a free one from the same visual
   family (here Big Shoulders Display Light).
3. **Sample the colours from their material**, again not by eye: a frame and
   `scale=1:1` give the exact value. The background of the client's dossier is
   `0xF7F7F3`, a warm white — not `0xFFFFFF`.
4. **Declare canvas and design canvas** (`PRESET_CANVAS_*`, `DESIGN_*`) and write
   the measurements on the design canvas: `px()` does the rest, and the same preset
   serves 1080p and 4K.

⚠️ **When moving to a light background, recheck every text colour.** The original
presets are all on a dark background with white text. On `0xF7F7F3` white
disappears: `OVL_COMPANY_COLOR`, `OVL_ASSET_COLOR`, `OVL_SIGNATURE_COLOR`,
`BAND_COLOR` and `WM_COLOR` have to go to dark ink. The proof
of the card alone **doesn't show it** — the card already has its own background. You only see it
by putting the overlay on a real clip.

⚠️ `BANDS=0` in the preset now really turns the band rules off. Before, the key was
dead and you needed `--no-bands` on the command line. A native 16:9 preset has
no frame to close and wants them off.

**The choice is {{OWNER}}'s and hasn't been made yet.** Until it is, the active
preset stays `yacht` with Poppins.

## Reference files

- `references/font-pairings.md` — the three proposals, the proofs, how to choose.
- `references/visual-system.md` — all the system's numeric values, and how to
  change them without breaking the alignment.
