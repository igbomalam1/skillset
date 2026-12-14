#!/usr/bin/env bash
# 06 — Applies the film's persistent overlay: company name, asset, studio
# signature, band rules and watermark.
#
# Apply it TO THE ALREADY CONCATENATED EDIT, not to the single clips: that way
# the text stays still through the crossfades instead of fading with them.
#
# USAGE:
#   ./06-title-overlay.sh in.mp4 out.mp4 --preset yacht \
#       --company "BLUE HARBOUR YACHTS" --asset "Cruiser 50 · SEA BREEZE" \
#       --signature "{{YOUR_NAME}}" --watermark "{{BRAND}}"
#
# Options: --no-bands  --no-watermark

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
TPL_DIR="$ROOT_DIR/pipeline/templates"

IN="${1:?usage: $0 in.mp4 out.mp4 --preset <name> [...]}";  shift
OUT="${1:?usage: $0 in.mp4 out.mp4 --preset <name> [...]}"; shift
[[ -f "$IN" ]] || die "input not found: $IN"

PRESET="yacht"; COMPANY=""; ASSET=""; SIGNATURE=""; WM=""; NOBANDS=0; NOWM=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --preset)    PRESET="$2"; shift 2;;
    --company)   COMPANY="$2"; shift 2;;
    --asset)     ASSET="$2"; shift 2;;
    --signature) SIGNATURE="$2"; shift 2;;
    --watermark) WM="$2"; shift 2;;
    --no-bands)  NOBANDS=1; shift;;
    --no-watermark) NOWM=1; shift;;
    *) die "unknown option: $1";;
  esac
done

load_preset "$PRESET"

# text <txt> <font> <size> <color> <spaced> <x-expr> <y>
text() {
  local txt="$1" ff="$2" sz="$3" col="$4" sp="$5" x="$6" y="$7"
  [[ -z "$txt" ]] && return
  [[ "$sp" == "1" ]] && txt="$(spaced "$txt")"
  sz="$(px "$sz")"
  # y and x can be ffmpeg expressions: scale only if it's a number.
  [[ "$y" =~ ^[0-9]+$ ]] && y="$(px "$y")"
  # Width guard here too: the persistent overlay didn't have one, and a long,
  # spaced name ran off the canvas without anyone noticing.
  sz="$(fit_fontsize "$(font "$ff")" "$sz" "$txt" "$(px "${MAX_TEXT_W:-920}")")"
  txt="$(dt_safe "$txt")"
  # Optional shadow. It's needed when the overlay crosses backgrounds of
  # different brightness — a light card and a dark clip in the same film: without
  # it, no single colour can work on both. Off by default: on a consistent
  # register it's a frill.
  local sh=""
  if [[ -n "${OVL_SHADOW_COLOR:-}" ]]; then
    sh=":shadowcolor=${OVL_SHADOW_COLOR}:shadowx=$(px "${OVL_SHADOW_X:-1}"):shadowy=$(px "${OVL_SHADOW_Y:-1}")"
  fi
  printf "drawtext=fontfile='%s':text='%s':fontsize=%s:fontcolor=%s:x=%s:y=%s%s," \
    "$(font "$ff")" "$txt" "$sz" "$col" "$x" "$y" "$sh"
}

VF=""
# BANDS=0 in the preset turns the rules off without having to pass --no-bands from outside:
# a native 16:9 preset has no frame to close.
if [[ $NOBANDS -eq 0 && "${BANDS:-1}" != "0" ]]; then
  # The rules close the top and bottom of the square image placed at y=420.
  BX="$(px "$BAND_X")"; BW="$(px "$BAND_W")"; BH="$(px "$BAND_H")"
  VF+="drawbox=x=${BX}:y=$(px "$BAND_Y1"):w=${BW}:h=${BH}:color=${BAND_COLOR}:t=fill,"
  VF+="drawbox=x=${BX}:y=$(px "$BAND_Y2"):w=${BW}:h=${BH}:color=${BAND_COLOR}:t=fill,"
fi
VF+="$(text "$COMPANY"   "$OVL_FONT" "$OVL_COMPANY_SIZE"   "$OVL_COMPANY_COLOR"   "$OVL_COMPANY_SPACED"   '(w-text_w)/2' "$OVL_COMPANY_Y")"
VF+="$(text "$ASSET"     "$OVL_FONT" "$OVL_ASSET_SIZE"     "$OVL_ASSET_COLOR"     "$OVL_ASSET_SPACED"     "$(px "$OVL_MARGIN_X")" "$OVL_ASSET_Y")"
VF+="$(text "$SIGNATURE" "$OVL_FONT" "$OVL_SIGNATURE_SIZE" "$OVL_SIGNATURE_COLOR" "$OVL_SIGNATURE_SPACED" "w-text_w-$(px "$OVL_MARGIN_X")" "$OVL_SIGNATURE_Y")"
if [[ $NOWM -eq 0 && -n "$WM" ]]; then
  VF+="$(text "$WM" "$WM_FONT" "$WM_SIZE" "$WM_COLOR" "$WM_SPACED" '(w-text_w)/2' '(h-text_h)/2')"
fi
VF+="format=yuv420p"

log "overlay [$PRESET_NAME] on $(basename "$IN")"
ffmpeg -y -v warning -stats -i "$IN" -vf "$VF" -an $(enc_flags) "$OUT"
log "→ $OUT"
