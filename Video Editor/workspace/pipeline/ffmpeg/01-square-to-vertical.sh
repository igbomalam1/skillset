#!/usr/bin/env bash
# 01 — Places a SQUARE clip on a 1080x1920 vertical canvas with blurred bands.
#
# WHY: Kling 3.0 ignores `aspect_ratio: 9:16` and returns 960x960 clips.
# Instead of cropping (you lose the subject) or adding black bars (reads cheap),
# the frame is duplicated: a blurred, desaturated copy fills the canvas and the
# sharp copy sits on top at y=420. The result reads as a format choice.
#
# USAGE: ./01-square-to-vertical.sh in.mp4 out.mp4 [y_offset]
#        y_offset default 420 -> image between y=420 and y=1500

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

IN="${1:?usage: $0 in.mp4 out.mp4 [y_offset]}"
OUT="${2:?usage: $0 in.mp4 out.mp4 [y_offset]}"
YOFF="${3:-420}"

[[ -f "$IN" ]] || die "input not found: $IN"
log "square -> 1080x1920  ($(dims "$IN"))  y_offset=$YOFF"

FILTER="[0:v]split=2[a][b];\
[a]scale=1920:1920:force_original_aspect_ratio=increase,crop=${CANVAS_W}:${CANVAS_H},\
gblur=sigma=60,eq=brightness=-0.52:saturation=0.28:contrast=0.85,\
colorbalance=bs=0.18:bm=0.06[bg];\
[b]scale=${CANVAS_W}:${CANVAS_W}:flags=lanczos,eq=saturation=1.06:contrast=1.03[fg];\
[bg][fg]overlay=0:${YOFF}:format=auto,format=yuv420p,fps=${FPS}[v]"

ffmpeg -y -v warning -stats -i "$IN" \
  -filter_complex "$FILTER" -map '[v]' -an \
  $(enc_flags_fast) "$OUT"

log "→ $OUT"
