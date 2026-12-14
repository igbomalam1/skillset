#!/usr/bin/env bash
# 05 — Generates a parametric title or end card.
#
# The title does NOT appear all at once: it builds up. Each line comes in 0.4-0.6 s
# after the previous one with a 0.7 s alpha rise. That's what separates a
# title card from a screen of text.
#
# USAGE:
#   ./05-title-card.sh out.mp4 --preset yacht --dur 3.2 \
#       --kicker "AMALFI COAST" --title "BLUE HARBOUR YACHTS" --subtitle "Cruiser 50 · SEA BREEZE"
#
# Options: --preset <name|path.conf>  --dur <seconds>  --bg <0xRRGGBB>
#          --kicker/--title/--subtitle <text>   (each one optional)
#          --note <text>   small-size line at the bottom of the canvas
#          --subtitle-font <file.ttf>  changes the font of the subtitle line only.
#            It's there for glyph coverage: many fonts have no Greek or
#            Cyrillic, and ffmpeg reports NOTHING — it simply doesn't
#            draw those characters. See assets/fonts/LICENSES.md.
#          --no-rule
#
# --note is for the lines that MUST be there but aren't the message: the
# AI disclosure, a credit, a legal note. They go where a film puts its
# end credits, not where it puts what it wants to say.

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
TPL_DIR="$ROOT_DIR/pipeline/templates"

OUT="${1:?usage: $0 out.mp4 --preset <name> --title <text> [...]}"; shift
PRESET="yacht"; DURATION=3.2; KICKER=""; TITLE=""; SUBTITLE=""; NOTE=""; NORULE=0; BG_OVR=""; SUBTITLE_FONT_OVR=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --preset)   PRESET="$2"; shift 2;;
    --dur)      DURATION="$2"; shift 2;;
    --bg)       BG_OVR="$2"; shift 2;;
    --kicker)   KICKER="$2"; shift 2;;
    --title)    TITLE="$2"; shift 2;;
    --subtitle) SUBTITLE="$2";  shift 2;;
    --note)     NOTE="$2";   shift 2;;
    --subtitle-font) SUBTITLE_FONT_OVR="$2"; shift 2;;
    --no-rule)  NORULE=1; shift;;
    *) die "unknown option: $1";;
  esac
done

load_preset "$PRESET"
[[ -n "$BG_OVR" ]] && BG="$BG_OVR"
[[ -n "$SUBTITLE_FONT_OVR" ]] && SUBTITLE_FONT="$SUBTITLE_FONT_OVR"

# Builds a drawtext with a delayed fade-in.
#   line <text> <fontfile> <size> <color> <spaced 0|1> <delay> <y>
line() {
  local txt="$1" ff="$2" sz="$3" col="$4" sp="$5" dl="$6" y="$7"
  [[ -z "$txt" ]] && return
  [[ "$sp" == "1" ]] && txt="$(spaced "$txt")"
  # Proportional measurements: the preset declares them on the canvas it was designed for.
  sz="$(px "$sz")"; y="$(px "$y")"
  # Width guard: a spaced serif at a large size runs off the canvas and the
  # title gets cut at the edges. A smaller size is better than a cut.
  sz="$(fit_fontsize "$(font "$ff")" "$sz" "$txt" "$(px "${MAX_TEXT_W:-920}")")"
  txt="$(dt_safe "$txt")"
  printf "drawtext=fontfile='%s':text='%s':fontsize=%s:fontcolor=%s:x=(w-text_w)/2:y=%s:alpha='min(1,max(0,(t-%s)/%s))'," \
    "$(font "$ff")" "$txt" "$sz" "$col" "$y" "$dl" "$FADE_IN"
}

VF=""
VF+="$(line "$KICKER" "$KICKER_FONT" "$KICKER_SIZE" "$KICKER_COLOR" "$KICKER_SPACED" "$KICKER_DELAY" "$KICKER_Y")"
VF+="$(line "$TITLE" "$TITLE_FONT" "$TITLE_SIZE" "$TITLE_COLOR" "$TITLE_SPACED" "$TITLE_DELAY" "$TITLE_Y")"
if [[ $NORULE -eq 0 && -n "$SUBTITLE" ]]; then
  FW="$(px "$RULE_W")"; FH="$(px "$RULE_H")"; FY="$(px "$RULE_Y")"
  FX=$(( (CANVAS_W - FW) / 2 ))
  if [[ "${RULE_TERRACED:-0}" == "1" ]]; then
    # The terraced rule: four strokes that step up, like the cross-section of the
    # dry-stone walls on the hillside. It's a proprietary mark, not decoration
    # -- and it's why a card for this client is recognisable without the name.
    SEG=$(( FW / 4 )); STEP="$(px "${RULE_STEP:-4}")"
    for k in 0 1 2 3; do
      SX=$(( FX + k * SEG ))
      SY=$(( FY - k * STEP ))
      VF+="drawbox=x=${SX}:y=${SY}:w=${SEG}:h=${FH}:color=${RULE_COLOR}:t=fill:enable='gte(t,${RULE_DELAY})',"
      if [[ $k -lt 3 ]]; then
        VF+="drawbox=x=$(( SX + SEG )):y=$(( SY - STEP )):w=${FH}:h=$(( STEP + FH )):color=${RULE_COLOR}:t=fill:enable='gte(t,${RULE_DELAY})',"
      fi
    done
  else
    VF+="drawbox=x=${FX}:y=${FY}:w=${FW}:h=${FH}:color=${RULE_COLOR}:t=fill:enable='gte(t,${RULE_DELAY})',"
  fi
fi
VF+="$(line "$SUBTITLE" "$SUBTITLE_FONT" "$SUBTITLE_SIZE" "$SUBTITLE_COLOR" "$SUBTITLE_SPACED" "$SUBTITLE_DELAY" "$SUBTITLE_Y")"
VF+="$(line "$NOTE" "${NOTE_FONT:-$SUBTITLE_FONT}" "${NOTE_SIZE:-15}" "${NOTE_COLOR:-0x1A1A18@0.38}" "${NOTE_SPACED:-0}" "${NOTE_DELAY:-1.4}" "${NOTE_Y:-1012}")"
VF+="format=yuv420p"

log "card [$PRESET_NAME] ${DURATION}s  bg=$BG"
ffmpeg -y -v warning -stats \
  -f lavfi -i "color=c=${BG}:s=${CANVAS_W}x${CANVAS_H}:d=${DURATION}:r=${FPS}" \
  -vf "$VF" -an $(enc_flags) "$OUT"

log "→ $OUT"
