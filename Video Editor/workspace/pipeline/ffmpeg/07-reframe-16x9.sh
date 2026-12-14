#!/usr/bin/env bash
# 07 — Derives a vertical 9:16 clip from a horizontal 16:9 master.
#
# WHY NOT CROP: on an architecture render the centre crop throws away
# half the composition — the house is on one side and the sea on the other. It uses
# the same language as 01 instead: a blurred, desaturated copy fills the canvas, the
# sharp copy sits on top, centred.
#
# APPLY IT BEFORE THE OVERLAY, never after: deriving from a 16:9 that already
# has titles cuts the text off, and that's the known flaw of the manual recipe
# this script replaces.
#
# USAGE: ./07-reframe-16x9.sh in.mp4 out.mp4 [y_offset] [--preset <name>]
#        The output canvas is CANVAS_W x CANVAS_H (default 1080x1920).
#        y_offset default: centred.
#        --preset controls the canvas and the treatment of the blurred background (REFRAME_* keys).

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

IN="${1:?usage: $0 in.mp4 out.mp4 [y_offset] [--preset name]}"; shift
OUT="${1:?usage: $0 in.mp4 out.mp4 [y_offset] [--preset name]}"; shift
YOFF_ARG=""; PRESET=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --preset) PRESET="$2"; shift 2;;
    *) YOFF_ARG="$1"; shift;;
  esac
done
[[ -n "$PRESET" ]] && load_preset "$PRESET"

[[ -f "$IN" ]] || die "input not found: $IN"

# Treatment of the blurred background. The defaults are the ones tuned to the dark
# register of the yacht preset; a light preset overrides them with the
# REFRAME_* keys, otherwise it ends up with an almost black background behind an identity
# made of warm white.
# REFRAME_MODE: 'blur' = blurred copy of itself (original default),
#               'flat' = solid colour field, like the page of a dossier.
# On an editorial identity the solid field reads as a choice; the blur as
# filler.
REFRAME_MODE="${REFRAME_MODE:-blur}"
REFRAME_BG="${REFRAME_BG:-${BG:-0x0E1A24}}"
REFRAME_SIGMA="${REFRAME_SIGMA:-60}"
REFRAME_EQ="${REFRAME_EQ:-brightness=-0.52:saturation=0.28:contrast=0.85}"
REFRAME_CB="${REFRAME_CB:-bs=0.18:bm=0.06}"

# Height of the image once brought to the full canvas width.
IMG_H=$(( CANVAS_W * 9 / 16 ))
(( IMG_H % 2 )) && IMG_H=$(( IMG_H + 1 ))          # an odd h breaks yuv420p
YOFF="${YOFF_ARG:-$(( (CANVAS_H - IMG_H) / 2 ))}"

log "reframe 16:9 -> ${CANVAS_W}x${CANVAS_H}  ($(dims "$IN"))  image ${CANVAS_W}x${IMG_H} at y=$YOFF"
log "  matching band rules: BAND_Y1=$(( YOFF - 2 ))  BAND_Y2=$(( YOFF + IMG_H ))"

if [[ "$REFRAME_MODE" == "flat" ]]; then
  FILTER="[1:v]scale=${CANVAS_W}:${CANVAS_H}[bg];\
[0:v]scale=${CANVAS_W}:${IMG_H}:flags=lanczos,eq=saturation=1.04:contrast=1.02[fg];\
[bg][fg]overlay=0:${YOFF}:format=auto,format=yuv420p,fps=${FPS}[v]"
  # The colour generator must be given its duration explicitly: with
  # filter_complex, -shortest doesn't stop an infinite lavfi source and ffmpeg
  # grinds on forever.
  D="$(dur "$IN")"
  ffmpeg -y -v warning -stats -i "$IN" \
    -f lavfi -i "color=c=${REFRAME_BG}:s=${CANVAS_W}x${CANVAS_H}:r=${FPS}:d=${D}" \
    -filter_complex "$FILTER" -map '[v]' -an -t "$D" \
    $(enc_flags_fast) "$OUT"
else
  FILTER="[0:v]split=2[a][b];\
[a]scale=${CANVAS_H}:${CANVAS_H}:force_original_aspect_ratio=increase,crop=${CANVAS_W}:${CANVAS_H},\
gblur=sigma=${REFRAME_SIGMA},eq=${REFRAME_EQ},\
colorbalance=${REFRAME_CB}[bg];\
[b]scale=${CANVAS_W}:${IMG_H}:flags=lanczos,eq=saturation=1.06:contrast=1.03[fg];\
[bg][fg]overlay=0:${YOFF}:format=auto,format=yuv420p,fps=${FPS}[v]"
  ffmpeg -y -v warning -stats -i "$IN" \
    -filter_complex "$FILTER" -map '[v]' -an \
    $(enc_flags_fast) "$OUT"
fi

log "→ $OUT"
