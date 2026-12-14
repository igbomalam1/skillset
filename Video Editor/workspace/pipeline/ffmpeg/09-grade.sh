#!/usr/bin/env bash
# 09 — Applies a named colour grade to a clip.
#
# WHY IT EXISTS: changing the time of day with a generative model means
# letting it reinvent the landscape. On a real project it actually happened — a
# hill with a dirt track became a headland over the open sea with
# the sun setting, and houses appeared that aren't in the project.
# On a property for sale that's not a cosmetic flaw: it's a different place.
#
# The grade does 90% of that job and can't invent anything, because
# it works on the pixels that are there. What it doesn't do is move the shadows: if you
# really need a low sun, the way is to ask the architect, not the model.
#
# USAGE: ./09-grade.sh in.mp4 out.mp4 --preset example-16x9 --grade golden-hour
# The preset defines grades as GRADE_<NAME IN UPPERCASE> variables (hyphens become underscores).

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

IN="${1:?usage: $0 in.mp4 out.mp4 --preset <name> --grade <name>}"; shift
OUT="${1:?usage: $0 in.mp4 out.mp4 --preset <name> --grade <name>}"; shift
[[ -f "$IN" ]] || die "input not found: $IN"

PRESET="example-16x9"; GRADE=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --preset) PRESET="$2"; shift 2;;
    --grade)  GRADE="$2";  shift 2;;
    *) die "unknown option: $1";;
  esac
done
[[ -n "$GRADE" ]] || die "--grade is required"

load_preset "$PRESET"

VAR="GRADE_$(printf '%s' "$GRADE" | tr '[:lower:]-' '[:upper:]_')"
FILTER="${!VAR:-}"
[[ -n "$FILTER" ]] || die "grade '$GRADE' not defined in preset $PRESET (looked up as \$$VAR)"

log "grade [$GRADE] on $(basename "$IN")"
ffmpeg -y -v warning -stats -i "$IN" -vf "${FILTER},format=yuv420p" -an $(enc_flags_fast) "$OUT"
log "→ $OUT"
