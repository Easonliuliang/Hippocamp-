.PHONY: phase0 phase1 phase2 phase3 phase4 all
phase0: ; bash scripts/run_blueprint.sh 0
phase1: ; bash scripts/run_blueprint.sh 1
phase2: ; bash scripts/run_blueprint.sh 2
phase3: ; bash scripts/run_blueprint.sh 3
phase4: ; bash scripts/run_blueprint.sh 4
all:    ; bash scripts/run_blueprint.sh all
