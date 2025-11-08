#!/usr/bin/env bash
set -euo pipefail
run() { bash scripts/codex_auto.sh "$1" "plans/$2"; }
case "${1:-all}" in
  0) run phase0 phase0_env.plan ;;
  1) run phase1 phase1_core.plan ;;
  2) run phase2 phase2_observer.plan ;;
  3) run phase3 phase3_translator.plan ;;
  4) run phase4 phase4_ux.plan ;;
  all)
    run phase0 phase0_env.plan
    run phase1 phase1_core.plan
    run phase2 phase2_observer.plan
    run phase3 phase3_translator.plan
    run phase4 phase4_ux.plan
  ;;
  *) echo "用法: bash scripts/run_blueprint.sh [0|1|2|3|4|all]"; exit 1;;
esac
