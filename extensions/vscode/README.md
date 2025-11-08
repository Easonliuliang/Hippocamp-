# Hippocamp VS Code Companion

This lightweight extension gives VS Code a direct bridge to the Hippocamp memory engine.

## Features

- `Hippocamp: Trigger Backup` — runs `memory_cli snapshot` and writes a timestamped JSON snapshot (defaults to `~/.hippocamp/backups`).
- `Hippocamp: Import Snapshot` — restores a saved snapshot and stashes the previous store automatically.
- Status bar entry for quick backups and a dedicated **Hippocamp** output channel with command logs.

## Configuration

All settings live under the `hippocamp` namespace:

- `hippocamp.backupDirectory`: override the snapshot output directory (`~/.hippocamp/backups` by default).
- `hippocamp.storePath`: customise the active memory store path (`~/.hippocamp/memory_store.json`).
- `hippocamp.cargoBinary`: the Cargo executable used to invoke `memory_cli` (defaults to `cargo`).

## Development

1. Install dependencies once for the root workspace (`npm install`, `npm install --prefix web`).
2. Open this repository in VS Code and run **Extension: Open Extension Folder** → `extensions/vscode`.
3. Use **Run → Start Debugging** to launch a Development Host with the extension active.

The extension executes `cargo run --bin memory_cli` under the hood, so ensure the binary builds cleanly (`cargo check`) before triggering commands from VS Code.
