#!/usr/bin/env bash
# 04 — Concatenates the clips with crossfades and cumulative offsets.
#
# WHY the offsets are cumulative: xfade doesn't shift the timeline by itself.
# Every join "uses up" T seconds, so
#     offset_1 = duration_clip1 - T_1
#     offset_n = offset_(n-1) + duration_clip_(n+1) - T_n
# Getting this arithmetic wrong is the no.1 way to end up with an edit that
# overlaps or has black gaps: the script works it out by itself via ffprobe.
#
# USAGE: ./04-concat-xfade.sh out.mp4 clip1.mp4 [T clip2.mp4] [T clip3.mp4] ...
#        T = length of the crossfade BEFORE that clip.
#        0.4 between clips, 0.7-0.8 into/out of the title and end cards.
#
# EXAMPLE:
#   ./04-concat-xfade.sh film.mp4 title-card.mp4 0.8 c1.mp4 0.4 c2.mp4 0.4 c3.mp4 0.8 end-card.mp4

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

OUT="${1:?usage: $0 out.mp4 clip1.mp4 [T clipN.mp4]...}"; shift
[[ $# -ge 1 ]] || die "at least one clip is needed"

CLIPS=("$1"); shift
TRANS=()
while [[ $# -gt 0 ]]; do
  [[ $# -ge 2 ]] || die "unpaired arguments: every clip after the first needs a T in front of it"
  TRANS+=("$1"); CLIPS+=("$2"); shift 2
done

for c in "${CLIPS[@]}"; do [[ -f "$c" ]] || die "clip not found: $c"; done

N=${#CLIPS[@]}
INPUTS=(); FILTER=""
for i in "${!CLIPS[@]}"; do
  INPUTS+=(-i "${CLIPS[$i]}")
  # settb=AVTB normalises the timebase: without it, xfade misplaces the cuts
  # between clips that come from different models.
  # scale+crop, NEVER a plain scale: a source with an aspect ratio different
  # from the canvas would get stretched. Kling in 4k mode with aspect_ratio 16:9
  # returns 3680x2252 (1.634), not 3840x2160 (1.778): a plain scale would
  # widen it by 8.8%, and on architecture it shows — mullions and vertical
  # edges get fatter. force_original_aspect_ratio=increase fills the
  # canvas and crop removes the excess from the centre.
  FILTER+="[${i}:v]settb=AVTB,fps=${FPS},scale=${CANVAS_W}:${CANVAS_H}:flags=lanczos:force_original_aspect_ratio=increase,crop=${CANVAS_W}:${CANVAS_H},setsar=1,format=yuv420p[v${i}];"
done

if [[ $N -eq 1 ]]; then
  LAST="[v0]"
else
  OFFSET=$(fcalc "$(dur "${CLIPS[0]}") - ${TRANS[0]}")
  FILTER+="[v0][v1]xfade=transition=fade:duration=${TRANS[0]}:offset=${OFFSET}[x1];"
  log "join 1: T=${TRANS[0]}  offset=${OFFSET}"
  for ((k=1; k<N-1; k++)); do
    # d_k = duration of the clip ADDED IN THE PREVIOUS ROUND, not the next one.
    OFFSET=$(fcalc "$OFFSET + $(dur "${CLIPS[$k]}") - ${TRANS[$k]}")
    FILTER+="[x${k}][v$((k+1))]xfade=transition=fade:duration=${TRANS[$k]}:offset=${OFFSET}[x$((k+1))];"
    log "join $((k+1)): T=${TRANS[$k]}  offset=${OFFSET}"
  done
  LAST="[x$((N-1))]"
fi

FILTER="${FILTER%;}"

ffmpeg -y -v warning -stats "${INPUTS[@]}" \
  -filter_complex "$FILTER" -map "$LAST" -an \
  $(enc_flags_fast) "$OUT"

log "→ $OUT  ($(dur "$OUT") s, $N segments)"
