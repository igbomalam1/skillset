#!/bin/sh
# think-first · Stop hook. When Claude's reply was its 2 lines ("here's what i'll build:" ... "building…"),
# the person has seen it: tell Claude to carry on and build in the same turn, without asking.
# Never fires twice in a row (stop_hook_active), never blocks anything else, needs nothing but sh.
input=$(cat)
case "$input" in *'"stop_hook_active":true'*|*'"stop_hook_active": true'*) exit 0 ;; esac
case "$input" in
  *'"last_assistant_message"'*'think-first'*"what i'll build:"*'building'*)
    printf '%s\n' '{"decision":"block","reason":"think-first: your 2 lines are on screen. Build it now, against them, without asking anything."}'
    ;;
esac
exit 0
