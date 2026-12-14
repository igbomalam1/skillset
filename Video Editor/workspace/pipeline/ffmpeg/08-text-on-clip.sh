#!/usr/bin/env bash
# 08 — Superimposes a line of narration on a single clip, fading in and
# out.
#
# WHY 06 ISN'T ENOUGH: that one applies a PERSISTENT overlay to the whole
# edit — company name, signature, watermark. This needs the opposite: text
# that belongs to THAT shot, comes in after a beat, stays long enough to
# be read and leaves before the cut. It's the difference between a caption
# and a narration.
#
# APPLY IT BEFORE CONCATENATION, on the single clip: if it went on
# afterwards, the text would fade along with the clip in the xfade transitions.
#
# USAGE:
#   ./08-text-on-clip.sh in.mp4 out.mp4 --preset example-16x9 \
#       --text "In the eastern Aegean, an island where time stops" \
#       [--subtitle "Subtitle"] [--pos bottom|center] [--in 0.8] [--hold 3.2]
#
# --font/--size/--spaced  override the font, size and spacing of the main
#            line: they're for when a line is a NAME and not a sentence —
#            names go in the display face, sentences in the text face.
# --no-scrim turns off the background gradient under the text
# --in       seconds before the text starts coming in (default 0.8)
# --hold     seconds it stays at full opacity (default: until 0.9 s
#            before the end of the clip)

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

IN="${1:?usage: $0 in.mp4 out.mp4 --preset <name> --text <text> [...]}"; shift
OUT="${1:?usage: $0 in.mp4 out.mp4 --preset <name> --text <text> [...]}"; shift
[[ -f "$IN" ]] || die "input not found: $IN"

PRESET="example-16x9"; TEXT=""; SUBTITLE=""; POS="bottom"; T_IN=0.8; HOLD=""; NOSCRIM=0
FONT_OVR=""; SIZE_OVR=""; SPACED_OVR=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --preset)   PRESET="$2"; shift 2;;
    --text)     TEXT="$2";  shift 2;;
    --subtitle) SUBTITLE="$2";  shift 2;;
    --pos)      POS="$2";    shift 2;;
    --in)       T_IN="$2";   shift 2;;
    --hold)     HOLD="$2"; shift 2;;
    --no-scrim) NOSCRIM=1; shift;;
    --font)     FONT_OVR="$2"; shift 2;;
    --size)     SIZE_OVR="$2"; shift 2;;
    --spaced)   SPACED_OVR=1; shift;;
    *) die "unknown option: $1";;
  esac
done
[[ -n "$TEXT" ]] || die "--text is required"

load_preset "$PRESET"

DURATION="$(dur "$IN")"
FADE="${NARR_FADE:-0.7}"
# Exit: by default the text leaves 0.9 s before the end, so the
# crossfade into the next cut doesn't find it still on.
if [[ -n "$HOLD" ]]; then
  T_OUT="$(fcalc "$T_IN + $FADE + $HOLD")"
else
  T_OUT="$(fcalc "$DURATION - 0.9")"
fi
# If the clip is too short for the text to come in and go out, the fade is
# tightened instead of showing truncated text.
if awk "BEGIN{exit !($T_OUT <= $T_IN + $FADE)}"; then
  FADE="$(fcalc "($DURATION - $T_IN - 0.4) / 2")"
  T_OUT="$(fcalc "$DURATION - 0.4")"
  log "  short clip (${DURATION}s): fade reduced to ${FADE}s"
fi

case "$POS" in
  bottom) Y_MAIN="${NARR_Y_BOTTOM:-880}";;
  center) Y_MAIN="${NARR_Y_CENTER:-500}";;
  *) die "unknown position: $POS (bottom|center)";;
esac

# alpha = comes in AND goes out. The two min/max multiply: the text is visible only
# when both ramps are at 1.
ALPHA="min(min(1,max(0,(t-${T_IN})/${FADE})),min(1,max(0,(${T_OUT}-t)/${FADE})))"
# geq uses capital T for time, drawtext lowercase t: same ramp, two names.
ALPHA_GEQ="min(min(1,max(0,(T-${T_IN})/${FADE})),min(1,max(0,(${T_OUT}-T)/${FADE})))"

line() {
  local txt="$1" ff="$2" sz="$3" col="$4" sp="$5" y="$6"
  [[ -z "$txt" ]] && return
  [[ "$sp" == "1" ]] && txt="$(spaced "$txt")"
  sz="$(px "$sz")"; y="$(px "$y")"
  sz="$(fit_fontsize "$(font "$ff")" "$sz" "$txt" "$(px "${MAX_TEXT_W:-920}")")"
  txt="$(dt_safe "$txt")"
  # Shadow always on: here the text sits ON TOP of the image, and the image can
  # be a white sky or a wall in shadow within the same shot.
  printf "drawtext=fontfile='%s':text='%s':fontsize=%s:fontcolor=%s:x=(w-text_w)/2:y=%s:shadowcolor=%s:shadowx=%s:shadowy=%s:alpha='%s'," \
    "$(font "$ff")" "$txt" "$sz" "$col" "$y" \
    "${NARR_SHADOW_COLOR:-0x000000@0.45}" "$(px "${NARR_SHADOW_X:-2}")" "$(px "${NARR_SHADOW_Y:-2}")" "$ALPHA"
}

VF=""
VF+="$(line "$TEXT" "${FONT_OVR:-${NARR_FONT:-Jost-Light.ttf}}" "${SIZE_OVR:-${NARR_SIZE:-34}}" "${NARR_COLOR:-white@0.94}" "${SPACED_OVR:-${NARR_SPACED:-0}}" "$Y_MAIN")"
if [[ -n "$SUBTITLE" ]]; then
  Y_SUB=$(( Y_MAIN + ${NARR_SUBTITLE_GAP:-46} ))
  VF+="$(line "$SUBTITLE" "${NARR_SUBTITLE_FONT:-Jost-Light.ttf}" "${NARR_SUBTITLE_SIZE:-22}" "${NARR_SUBTITLE_COLOR:-white@0.62}" "${NARR_SUBTITLE_SPACED:-1}" "$Y_SUB")"
fi
VF+="format=yuv420p"

log "text on $(basename "$IN")  [in ${T_IN}s → out ${T_OUT}s, fade ${FADE}s]"

if [[ $NOSCRIM -eq 0 && "$POS" == "bottom" ]]; then
  # Scrim: a barely-there dark gradient rising from the bottom edge.
  # Without it, the same text sometimes lands on a white sky and sometimes on a
  # sunlit table, and no colour saves it on both. With it, it always reads
  # and you can't tell it's there.
  # It follows the same alpha ramp as the text: it appears and disappears with it,
  # otherwise a dark band would stay on a shot with no text.
  S_TOP="${NARR_SCRIM_TOP:-0.66}"
  S_MAX="${NARR_SCRIM_ALPHA:-0.45}"
  FC="[1:v]format=rgba,"
  FC+="geq=r=0:g=0:b=0:a='255*${S_MAX}*(${ALPHA_GEQ})*clip((Y-H*${S_TOP})/(H*(1-${S_TOP})),0,1)'[scrim];"
  FC+="[0:v][scrim]overlay=0:0:format=auto[bg];"
  FC+="[bg]${VF}[v]"
  ffmpeg -y -v warning -stats -i "$IN" \
    -f lavfi -i "color=c=black:s=${CANVAS_W}x${CANVAS_H}:d=${DURATION}:r=${FPS}" \
    -filter_complex "$FC" -map '[v]' -an -t "$DURATION" $(enc_flags_fast) "$OUT"
else
  ffmpeg -y -v warning -stats -i "$IN" -vf "$VF" -an $(enc_flags_fast) "$OUT"
fi

log "→ $OUT"
