#!/usr/bin/env bash
# 03 — Fixes clips with judder or micro-stutter, and/or slows them down.
#
# WHY: a plain setpts slows down by duplicating frames and the judder stays.
# minterpolate SYNTHESISES the in-between frames with motion compensation, so
# the motion becomes continuous instead of jerky.
# It costs CPU time: use it only on the clips that need it.
#
# USAGE: ./03-retime-minterpolate.sh in.mp4 out.mp4 [pts_factor]
#        pts_factor 1.0 = same speed (smoothing only)
#        pts_factor 1.25 = 25% slower

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

IN="${1:?usage: $0 in.mp4 out.mp4 [pts_factor]}"
OUT="${2:?usage: $0 in.mp4 out.mp4 [pts_factor]}"
PTS="${3:-1.0}"

[[ -f "$IN" ]] || die "input not found: $IN"
log "retime PTS*${PTS} + motion interpolation (slow, please wait)"

ffmpeg -y -v warning -stats -i "$IN" \
  -vf "setpts=PTS*${PTS},minterpolate=fps=${FPS}:mi_mode=mci:mc_mode=aobmc:vsbmc=1" \
  -an $(enc_flags_fast) "$OUT"

log "→ $OUT  ($(dur "$OUT") s)"
