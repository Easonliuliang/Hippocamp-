#!/usr/bin/env bash
set -euo pipefail
TASK_NAME="${1:-}"; PLAN_FILE="${2:-}"
if [[ -z "$TASK_NAME" || -z "$PLAN_FILE" ]]; then
  echo "用法: bash scripts/codex_auto.sh <任务名> <PLAN文件>"; exit 1
fi
mkdir -p logs
codex trust add . >/dev/null 2>&1 || true
LOG="logs/codex_${TASK_NAME}_$(date +%Y%m%d_%H%M%S).log"
echo "RUN $TASK_NAME -> $PLAN_FILE (log: $LOG)"
codex exec --sandbox danger-full-access < "$PLAN_FILE" 2>&1 | tee "$LOG"
echo "DONE $TASK_NAME"
