#!/usr/bin/env bash
# font-proof.sh — renders a static proof (PNG) of a typographic preset,
# so you choose a pairing by looking at it instead of imagining it.
#
# USAGE: ./font-proof.sh <preset> <out.png> [--kicker T] [--title T] [--subtitle T]
# EXAMPLE: ./font-proof.sh proposals/B-playfair-inter /tmp/B.png

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

PRESET="${1:?usage: $0 <preset> <out.png> [...]}"; shift
OUT="${1:?usage: $0 <preset> <out.png> [...]}";    shift
K="AMALFI COAST"; T="BLUE HARBOUR YACHTS"; S="Cruiser 50 · SEA BREEZE"
while [[ $# -gt 0 ]]; do
  case "$1" in
    --kicker) K="$2"; shift 2;; --title) T="$2"; shift 2;; --subtitle) S="$2"; shift 2;;
    *) die "unknown option: $1";;
  esac
done

TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
"$PIPE_DIR/05-title-card.sh" "$TMP/c.mp4" --preset "$PRESET" --dur 3.0 \
  --kicker "$K" --title "$T" --subtitle "$S" >/dev/null

# Frame at the end of the card: every entrance is already complete.
ffmpeg -y -v error -sseof -0.2 -i "$TMP/c.mp4" -frames:v 1 "$OUT"
log "proof [$PRESET] → $OUT"
