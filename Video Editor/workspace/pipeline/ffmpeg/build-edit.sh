#!/usr/bin/env bash
# build-edit.sh — orchestrator. Builds the finished film from a manifest.
#
# Runs, in order: trim unstable frames → (retime if requested) → vertical canvas →
# cards → xfade concatenation → persistent overlay.
#
# USAGE: ./build-edit.sh <client-folder>/04-edits/edit.conf
#
# Source files are resolved relative to <client-folder>/03-generated-clips/.
# The output goes into <client-folder>/04-edits/.
# See edit.conf.example for the format.

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
SCRIPTS="$PIPE_DIR"

MAN="${1:?usage: $0 path/edit.conf}"
[[ -f "$MAN" ]] || die "manifest not found: $MAN"
MAN_DIR="$(cd "$(dirname "$MAN")" && pwd)"          # .../04-edits
CLIENT_DIR="$(cd "$MAN_DIR/.." && pwd)"
SRC_DIR="$CLIENT_DIR/03-generated-clips"
WORK="$MAN_DIR/_work"; mkdir -p "$WORK"

# --- reading the manifest -----------------------------------------------------
PRESET="yacht"; COMPANY=""; ASSET=""; SIGNATURE=""; WATERMARK=""
OPENING_KICKER=""; OPENING_TITLE=""; OPENING_SUBTITLE=""; OPENING_DUR=3.2
END_KICKER=""; END_TITLE=""; END_SUBTITLE=""; END_NOTE=""; END_SUBTITLE_FONT=""; END_DUR=3.0
T_CARD=0.8; T_CLIP=0.4; OUTPUT="edit.mp4"
CLIP_FILE=(); CLIP_SHAPE=(); CLIP_RETIME=(); NARRATION=(); T_OVR=(); GRADES=()

while IFS= read -r line || [[ -n "$line" ]]; do
  line="${line%%$'\r'}"
  [[ -z "${line// }" || "${line#\#}" != "$line" ]] && continue
  key="${line%%=*}"; val="${line#*=}"
  key="$(printf '%s' "$key" | tr -d '[:space:]')"
  val="$(printf '%s' "$val" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
  if [[ "$key" == "CLIP" ]]; then
    read -r f shape rt <<<"$val"
    CLIP_FILE+=("$f"); CLIP_SHAPE+=("${shape:-square}"); CLIP_RETIME+=("${rt:-}")
  elif [[ "$key" == "GRADE" ]]; then
    # GRADE=<n>|<name>  applies a colour grade to clip n.
    GRADES+=("$val")
  elif [[ "$key" == "T" ]]; then
    # T=<join>|<seconds>  overrides the length of ONE crossfade.
    # It's there because an edit where every transition is identical sounds
    # mechanical: widen it where the film breathes, tighten it where it pushes on.
    T_OVR+=("$val")
  elif [[ "$key" == "NARRATION" ]]; then
    # NARRATION=<n>|<text>|<subtitle>|<pos>|<font>|<size>|<spaced 0|1>
    # n = 1-based clip index. Only <n> and <text> are required.
    # The separator is the vertical bar and not the space, because in here
    # there are whole sentences with commas and dashes.
    NARRATION+=("$val")
  else
    printf -v "$key" '%s' "$val"
  fi
done < "$MAN"

[[ ${#CLIP_FILE[@]} -gt 0 ]] || die "the manifest has no CLIP= lines"

# --- canvas set by the preset -------------------------------------------------
# The preset is the authority on the format. It has to be read here and passed
# to the child scripts via the environment: 02, 03 and 04 don't source any preset
# and would otherwise stay on the default 1080x1920 canvas.
load_preset "$PRESET"
export CANVAS_W CANVAS_H FPS CRF DESIGN_W DESIGN_H
log "canvas ${CANVAS_W}x${CANVAS_H} @ ${FPS}fps  [preset $PRESET_NAME]"

# --- preparing the clips ------------------------------------------------------
PREP=()
for i in "${!CLIP_FILE[@]}"; do
  f="${CLIP_FILE[$i]}"; shape="${CLIP_SHAPE[$i]}"; rt="${CLIP_RETIME[$i]}"
  src="$f"; [[ -f "$src" ]] || src="$SRC_DIR/$f"
  [[ -f "$src" ]] || die "clip not found: $f (looked in $SRC_DIR)"
  b="$(printf '%02d' $((i+1)))"

  log "[$b] $f  ($shape${rt:+, retime $rt})"
  "$SCRIPTS/02-trim-unstable.sh" "$src" "$WORK/${b}-trim.mp4" >/dev/null
  cur="$WORK/${b}-trim.mp4"

  if [[ -n "$rt" ]]; then
    "$SCRIPTS/03-retime-minterpolate.sh" "$cur" "$WORK/${b}-retime.mp4" "$rt" >/dev/null
    cur="$WORK/${b}-retime.mp4"
  fi

  if [[ "$shape" == "square" ]]; then
    "$SCRIPTS/01-square-to-vertical.sh" "$cur" "$WORK/${b}-vert.mp4" >/dev/null
    cur="$WORK/${b}-vert.mp4"
  fi

  # Colour grade, if requested. It goes before the narration: the text must
  # not pick up the colour shift.
  for g in "${GRADES[@]:-}"; do
    [[ -z "$g" ]] && continue
    IFS='|' read -r gidx gname <<<"$g"
    gidx="$(printf '%s' "$gidx" | tr -d '[:space:]')"
    [[ "$gidx" == "$((i+1))" ]] || continue
    "$SCRIPTS/09-grade.sh" "$cur" "$WORK/${b}-grade.mp4" --preset "$PRESET" --grade "$gname" >/dev/null
    cur="$WORK/${b}-grade.mp4"
    log "     grade: $gname"
  done

  # Superimposed narration, if the manifest has one for this clip.
  # It goes HERE, on the single clip: applied after concatenation, the
  # text would fade along with the clip in the xfade transitions.
  for n in "${NARRATION[@]:-}"; do
    [[ -z "$n" ]] && continue
    IFS='|' read -r idx txt sub pos fnt sz spc <<<"$n"
    idx="$(printf '%s' "$idx" | tr -d '[:space:]')"
    [[ "$idx" == "$((i+1))" ]] || continue
    "$SCRIPTS/08-text-on-clip.sh" "$cur" "$WORK/${b}-narr.mp4" --preset "$PRESET" \
      --text "$txt" ${sub:+--subtitle "$sub"} ${pos:+--pos "$pos"} \
      ${fnt:+--font "$fnt"} ${sz:+--size "$sz"} ${spc:+--spaced} >/dev/null
    cur="$WORK/${b}-narr.mp4"
    log "     narration: \"${txt:0:52}\""
  done

  PREP+=("$cur")
done

# --- cards --------------------------------------------------------------------
SEQ=(); TS=()
if [[ -n "$OPENING_TITLE" ]]; then
  "$SCRIPTS/05-title-card.sh" "$WORK/00-opening.mp4" --preset "$PRESET" --dur "$OPENING_DUR" \
    ${OPENING_KICKER:+--kicker "$OPENING_KICKER"} --title "$OPENING_TITLE" \
    ${OPENING_SUBTITLE:+--subtitle "$OPENING_SUBTITLE"} >/dev/null
  SEQ+=("$WORK/00-opening.mp4"); TS+=("$T_CARD")
fi
for p in "${PREP[@]}"; do SEQ+=("$p"); TS+=("$T_CLIP"); done
if [[ -n "$END_TITLE" ]]; then
  "$SCRIPTS/05-title-card.sh" "$WORK/99-end.mp4" --preset "$PRESET" --dur "$END_DUR" \
    ${END_KICKER:+--kicker "$END_KICKER"} --title "$END_TITLE" \
    ${END_SUBTITLE:+--subtitle "$END_SUBTITLE"} ${END_NOTE:+--note "$END_NOTE"} \
    ${END_SUBTITLE_FONT:+--subtitle-font "$END_SUBTITLE_FONT"} >/dev/null
  TS[$((${#SEQ[@]}-1))]="$T_CARD"     # into the end card the crossfade is long
  SEQ+=("$WORK/99-end.mp4")
fi

# --- pacing: one-off crossfade overrides --------------------------------------
for o in "${T_OVR[@]:-}"; do
  [[ -z "$o" ]] && continue
  IFS='|' read -r gi gv <<<"$o"
  gi="$(printf '%s' "$gi" | tr -d '[:space:]')"
  gv="$(printf '%s' "$gv" | tr -d '[:space:]')"
  if [[ "$gi" =~ ^[0-9]+$ ]] && (( gi >= 1 && gi <= ${#TS[@]} )); then
    TS[$((gi-1))]="$gv"
    log "pacing: join $gi → ${gv}s"
  else
    die "T=$o : join index out of range (1..${#TS[@]})"
  fi
done

# --- concatenation + overlay --------------------------------------------------
ARGS=("$WORK/_concat.mp4" "${SEQ[0]}")
for ((i=1; i<${#SEQ[@]}; i++)); do ARGS+=("${TS[$((i-1))]}" "${SEQ[$i]}"); done
"$SCRIPTS/04-concat-xfade.sh" "${ARGS[@]}"

"$SCRIPTS/06-title-overlay.sh" "$WORK/_concat.mp4" "$MAN_DIR/$OUTPUT" --preset "$PRESET" \
  ${COMPANY:+--company "$COMPANY"} ${ASSET:+--asset "$ASSET"} \
  ${SIGNATURE:+--signature "$SIGNATURE"} ${WATERMARK:+--watermark "$WATERMARK"}

log "DONE → $MAN_DIR/$OUTPUT  ($(dur "$MAN_DIR/$OUTPUT") s)"
log "intermediates in $WORK/ (safe to delete)"
