#!/usr/bin/env bash

set -euo pipefail

REQUIRED_NODE_MAJOR=18
TAURI_BREW_PACKAGES=(
  pkg-config
  cairo
  pango
  libpng
  jpeg
  giflib
  librsvg
)

usage() {
  cat <<'EOF'
Usage: scripts/dev_setup.sh [--check]

Install or validate the Hippocamp development toolchain.
  --check   Verify prerequisites are installed without making changes.
EOF
}

command_exists() {
  command -v "$1" >/dev/null 2>&1
}

ensure_macos() {
  if [[ "$(uname -s)" != "Darwin" ]]; then
    echo "This setup script currently targets macOS. Detected $(uname -s)." >&2
    exit 1
  fi
}

get_node_major() {
  node -v | sed -E 's/^v([0-9]+).*/\1/'
}

check_rust() {
  if command_exists rustup; then
    rustup show active-toolchain >/dev/null 2>&1 || return 1
  elif command_exists cargo; then
    return 0
  else
    return 1
  fi
}

install_rust() {
  if ! command_exists rustup; then
    echo "Installing rustup + Rust stable..."
    curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --default-toolchain stable
    export PATH="$HOME/.cargo/bin:$PATH"
  fi
  echo "Ensuring Rust stable toolchain..."
  rustup toolchain install stable
  rustup default stable
}

check_node() {
  if ! command_exists node; then
    return 1
  fi
  local current_major
  current_major=$(get_node_major)
  [[ "${current_major}" -ge "${REQUIRED_NODE_MAJOR}" ]]
}

install_node() {
  if command_exists fnm; then
    echo "Installing Node.js ${REQUIRED_NODE_MAJOR}.x via fnm..."
    fnm install ${REQUIRED_NODE_MAJOR}
    fnm default ${REQUIRED_NODE_MAJOR}
  elif command_exists brew; then
    echo "Installing Node.js via Homebrew..."
    brew install node
  else
    echo "Node.js not installed and neither fnm nor Homebrew detected. Install Node.js v${REQUIRED_NODE_MAJOR}+ manually." >&2
    exit 1
  fi
}

check_tauri_deps() {
  if ! command_exists brew; then
    return 1
  fi
  local missing=0
  for pkg in "${TAURI_BREW_PACKAGES[@]}"; do
    if ! brew list "${pkg}" >/dev/null 2>&1; then
      missing=1
      break
    fi
  done
  return "${missing}"
}

install_tauri_deps() {
  if ! command_exists brew; then
    echo "Homebrew is required to install Tauri dependencies on macOS. Install it from https://brew.sh/ and rerun this script." >&2
    exit 1
  fi
  echo "Installing Tauri dependencies via Homebrew..."
  brew update
  for pkg in "${TAURI_BREW_PACKAGES[@]}"; do
    if ! brew list "${pkg}" >/dev/null 2>&1; then
      brew install "${pkg}"
    fi
  done
  xcode-select --install >/dev/null 2>&1 || true
}

CHECK_ONLY=false
if [[ "${1:-}" == "--help" ]]; then
  usage
  exit 0
elif [[ "${1:-}" == "--check" ]]; then
  CHECK_ONLY=true
elif [[ "${1:-}" != "" ]]; then
  usage
  exit 1
fi

ensure_macos

missing=()

if check_rust; then
  echo "Rust toolchain: OK"
else
  missing+=("Rust")
fi

if check_node; then
  echo "Node.js: OK (>=${REQUIRED_NODE_MAJOR})"
else
  missing+=("Node.js ${REQUIRED_NODE_MAJOR}+")
fi

if check_tauri_deps; then
  echo "Tauri deps: OK"
else
  missing+=("Tauri brew packages")
fi

if "${CHECK_ONLY}"; then
  if [[ "${#missing[@]}" -eq 0 ]]; then
    echo "All prerequisites installed."
    exit 0
  fi
  echo "Missing prerequisites: ${missing[*]}" >&2
  exit 1
fi

if [[ "${#missing[@]}" -eq 0 ]]; then
  echo "All prerequisites already satisfied."
  exit 0
fi

[[ " ${missing[*]} " == *" Rust "* ]] && install_rust
[[ " ${missing[*]} " == *" Node.js ${REQUIRED_NODE_MAJOR}+ "* ]] && install_node
[[ " ${missing[*]} " == *" Tauri brew packages "* ]] && install_tauri_deps

echo "Development environment ready."
