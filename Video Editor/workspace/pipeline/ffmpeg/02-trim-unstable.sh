#!/usr/bin/env bash
# 02 — Trims the unstable frames at the head and tail. MANDATORY on every
# generated clip.
#
# WHY: video models have shaky starts and endings — the first and last
# half-tenth of a second hold the model settling in. Trimming 4 frames
# per side is the single step that most makes the footage look well shot
# rather than generated.
#
# USAGE: ./02-trim-unstable.sh in.mp4 out.mp4 [n_frames]
#        n_frames default 4  ->  -ss 0.167 -t (duration-0.334)

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

IN="${1:?usage: $0 in.mp4 out.mp4 [n_frames]}"
OUT="${2:?usage: $0 in.mp4 out.mp4 [n_frames]}"
NF="${3:-4}"

[[ -f "$IN" ]] || die "input not found: $IN"

D=$(dur "$IN")
CUT=$(fcalc "$NF / $FPS")            # 4/24 = 0.167
NEWD=$(fcalc "$D - 2 * $CUT")        # duration - 0.334

awk "BEGIN{exit !($NEWD > 0.5)}" || die "clip too short ($D s) to trim ${NF}+${NF} frames"

log "trim ${NF}f/side: $D s -> $NEWD s"
ffmpeg -y -v warning -stats -ss "$CUT" -t "$NEWD" -i "$IN" \
  -an $(enc_flags_fast) "$OUT"

log "→ $OUT"
