#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

log() {
  printf '[prewarm] %s\n' "$*"
}

run_if_present() {
  local label="$1"
  local dir="$2"
  local cmd="$3"
  shift 3
  if [[ -f "${dir}/${label}" ]]; then
    log "Running ${cmd} in ${dir}"
    (cd "${dir}" && "$@" )
  else
    log "Skipping ${cmd}; ${label} not found in ${dir}"
  fi
}

print_versions() {
  for tool in rustc cargo node npm pnpm bun; do
    if command -v "${tool}" >/dev/null 2>&1; then
      log "$(${tool} --version)"
    fi
  done
}

print_versions

run_if_present "package.json" "${ROOT_DIR}" "npm install" npm install
run_if_present "package.json" "${ROOT_DIR}/web" "npm install" npm install
run_if_present "Cargo.toml" "${ROOT_DIR}" "cargo fetch" cargo fetch

log "Environment prewarm complete."
