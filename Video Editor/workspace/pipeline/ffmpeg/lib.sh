#!/usr/bin/env bash
# lib.sh — shared configuration and helpers for the video pipeline.
# Sourced by every script. Do not run it directly.

set -euo pipefail

# --- ffmpeg PATH (Homebrew on macOS) -----------------------------------------
# WARNING: Homebrew's `ffmpeg` formula (9.x) is a minimal build WITHOUT
# libfreetype, so it has no drawtext filter — none of the titling would
# work. You need `ffmpeg-full`, which is keg-only and must go first in PATH.
#   brew install ffmpeg-full
export PATH="/opt/homebrew/opt/ffmpeg-full/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
command -v ffmpeg  >/dev/null || { echo "ffmpeg not found. brew install ffmpeg-full" >&2; exit 1; }
command -v ffprobe >/dev/null || { echo "ffprobe not found. brew install ffmpeg-full" >&2; exit 1; }
# (no pipe into grep -q: with `set -o pipefail` the SIGPIPE on ffmpeg
# would make the check fail even when the filter is there)
_FILTERS="$(ffmpeg -hide_banner -filters 2>/dev/null || true)"
case "$_FILTERS" in *" drawtext "*) : ;; *)
  echo "This ffmpeg has no drawtext filter (built without libfreetype)." >&2
  echo "Fix it with:  brew install ffmpeg-full" >&2
  exit 1;;
esac
unset _FILTERS

# --- Workspace root -----------------------------------------------------------
PIPE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$PIPE_DIR/../.." && pwd)"
FONT_DIR="$ROOT_DIR/assets/fonts"

# --- Canvas specs -------------------------------------------------------------
# The default is still the vertical reel: it's the workspace's main format.
# A preset or build-edit.sh can force another canvas by exporting these
# variables BEFORE sourcing lib.sh — that's how 16:9 and 4K work.
CANVAS_W="${CANVAS_W:-1080}"
CANVAS_H="${CANVAS_H:-1920}"
FPS="${FPS:-24}"
CRF="${CRF:-18}"  # 18-19. Below 18 the file gets heavier with no visible gain.

# Encoding flags for the pipeline's FINAL output.
enc_flags() {
  printf '%s\n' -c:v libx264 -crf "$CRF" -preset slow \
                -pix_fmt yuv420p -movflags +faststart -r "$FPS"
}

# Flags for INTERMEDIATES (trim, retime, canvas, reframe, concatenation).
# These files get re-encoded further down the chain, so spending
# `-preset slow` on them is wasted time: on a 4K canvas encoding runs at 0.03x
# and a one-minute film takes more than half an hour. `ultrafast` with a lower
# CRF keeps the quality (the intermediate is near-transparent) and runs ~20x
# faster. Final quality is decided by the last pass, not these.
enc_flags_fast() {
  local crf=$(( CRF - 4 )); (( crf < 10 )) && crf=10
  printf '%s\n' -c:v libx264 -crf "$crf" -preset ultrafast \
                -pix_fmt yuv420p -r "$FPS"
}

# --- Proportional typography --------------------------------------------------
# Presets declare their measurements (sizes, y, rules) on the canvas they were
# designed for, via DESIGN_W/DESIGN_H. px() maps them onto the actual canvas.
# That way ONE preset serves 1080p and 4K without duplicating thirty numbers,
# and the original presets — designed on 1080x1920, which is also the default —
# stay unchanged because the factor is exactly 1.
DESIGN_W="${DESIGN_W:-1080}"
DESIGN_H="${DESIGN_H:-1920}"

# px <value>  -> value rescaled to the current canvas, integer, minimum 1
px() {
  awk -v v="$1" -v ch="$CANVAS_H" -v dh="$DESIGN_H" \
    'BEGIN{ r=int(v*ch/dh + 0.5); if (r<1) r=1; print r }'
}

# Sources _base.conf + the given preset (name or .conf path) and aligns the
# canvas with what the preset declares. Call it AFTER lib.sh.
#   load_preset <name|path.conf>
load_preset() {
  local preset="$1" tpl="$ROOT_DIR/pipeline/templates" conf
  conf="$preset"; [[ -f "$conf" ]] || conf="$tpl/${preset}.conf"
  [[ -f "$conf" ]] || die "preset not found: $preset"
  # shellcheck disable=SC1090
  source "$tpl/_base.conf"; source "$conf"
  # If the preset declares a canvas, the preset is the authority.
  [[ -n "${PRESET_CANVAS_W:-}" ]] && CANVAS_W="$PRESET_CANVAS_W"
  [[ -n "${PRESET_CANVAS_H:-}" ]] && CANVAS_H="$PRESET_CANVAS_H"
  # Consistency: measurements are scaled by a single factor, so the design's
  # aspect ratio must match the canvas's.
  awk -v cw="$CANVAS_W" -v ch="$CANVAS_H" -v dw="$DESIGN_W" -v dh="$DESIGN_H" \
    'BEGIN{ a=cw/ch; b=dw/dh; d=(a>b?a-b:b-a); exit (d>0.01) }' \
    || die "preset $preset: design aspect ratio (${DESIGN_W}x${DESIGN_H}) differs from the canvas (${CANVAS_W}x${CANVAS_H})"
}

# --- Fonts -------------------------------------------------------------------
# Fonts live in assets/fonts/, NOT in /usr/share/fonts (a Linux path).
font() {
  local f="$FONT_DIR/$1"
  [[ -f "$f" ]] || { echo "Missing font: $f" >&2; exit 1; }
  printf '%s' "$f"
}

# --- Helpers -----------------------------------------------------------------
# Duration of a video file in seconds.
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }

# WxH dimensions of a video file.
dims() { ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "$1"; }

# Float arithmetic.
fcalc() { awk "BEGIN{printf \"%.3f\", $1}"; }

# Letter spacing: ffmpeg doesn't support it, so you get it by inserting spaces.
#   spaced "BLUE HARBOUR YACHTS" -> "B L U E   H A R B O U R   Y A C H T S"
spaced() { printf '%s' "$1" | sed 's/./& /g' | sed 's/ *$//'; }

# Sanitises text for drawtext.
# Apostrophes break ffmpeg's parsing: it turns them into a typographic apostrophe
# (U+2019), which is also typographically correct. Escapes : \ %
dt_safe() {
  printf '%s' "$1" \
    | sed "s/'/\xe2\x80\x99/g" \
    | sed 's/\\/\\\\\\\\/g; s/:/\\:/g; s/%/\\%/g'
}

log() { printf '\033[1;36m▸\033[0m %s\n' "$*" >&2; }
die() { printf '\033[1;31m✗\033[0m %s\n' "$*" >&2; exit 1; }

# --- Measuring text width ----------------------------------------------------
# ffmpeg doesn't expose font metrics, but you can measure them: draw the
# text on a very wide canvas and read the bounding box from cropdetect.
#   text_width <fontfile> <fontsize> <text>   -> width in px
# NOTE: limit=0.1 and no lower, because `color=black` in limited-range yuv has
# Y=16 and with lower thresholds cropdetect treats the whole canvas as "content".
text_width() {
  local ff="$1" sz="$2" txt="$3" out
  txt="$(dt_safe "$txt")"
  out=$(ffmpeg -hide_banner -f lavfi -i "color=black:s=6000x400:d=0.6:r=5" \
        -vf "drawtext=fontfile='${ff}':text='${txt}':fontsize=${sz}:fontcolor=white:x=100:y=100,cropdetect=limit=0.1:round=2:reset=1" \
        -frames:v 3 -f null - 2>&1 | sed -n 's/.*crop=\([0-9]*\):.*/\1/p' | tail -1)
  printf '%s' "${out:-0}"
}

# Shrinks fontsize until the text fits inside max_w. Returns the size.
#   fit_fontsize <fontfile> <nominal_size> <text> <max_w>
fit_fontsize() {
  local ff="$1" sz="$2" txt="$3" maxw="$4" w
  w=$(text_width "$ff" "$sz" "$txt")
  [[ "$w" -le 0 ]] && { printf '%s' "$sz"; return; }       # measurement failed: leave it alone
  [[ "$w" -le "$maxw" ]] && { printf '%s' "$sz"; return; }
  local new
  new=$(awk "BEGIN{printf \"%d\", int($sz * $maxw / $w)}")
  log "  auto-fit: ${sz}px -> ${new}px (text ${w}px > ${maxw}px)"
  printf '%s' "$new"
}
