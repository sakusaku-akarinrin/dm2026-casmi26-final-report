#!/usr/bin/env bash
set -u
cd /home/akane/Documents/Programming/dm2026-casmi26-final-report
BRIEF="$1"
LOG="$2"
PROMPT="$(cat "$BRIEF")"
agy --mode accept-edits --dangerously-skip-permissions --print-timeout=0s --print "$PROMPT" > "$LOG" 2> "${LOG%.log}.err"
echo "EXIT:$?" >> "$LOG"
