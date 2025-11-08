# Hippocamp v0.1 · Manual Memory Engine Walkthrough

The v0.1 release exposes a minimal memory console that lets you store and recall text via the new vector engine. Follow the flow below to run an end-to-end experiment on your machine.

## 1. Bootstrap

```bash
# Install root dev tooling (Tauri CLI + scripts)
npm install

# Install front-end dependencies
npm install --prefix web
```

## 2. Launch the Desktop Shell

```bash
npm run tauri:dev
```

When the window opens you’ll see two panels:

- **Remember** accepts free-form text plus optional metadata (`key=value` or JSON).
- **Recall** lets you query for the most similar memories using cosine similarity.

## 3. Manual Round-Trip

1. In **Remember**, add a short note (e.g., “Documented manual memory roundtrip”) and optional metadata (`source=docs/manual_memory.md`).
2. Submit the form; the app will render the allocated memory ID in the status banner.
3. In **Recall**, search for a related term (e.g., “manual memory”), set `Top K` to 3, and submit.
4. Matching items appear in the results list with similarity scores and metadata merged inline.

The UI surfaces common edge cases (empty input, invalid metadata) with lightweight status messages so you can iterate quickly.

## 4. Import, Export, and Automated Backups

Open the **Backups** panel in the desktop shell to safeguard your memory store:

- **Export snapshot** writes the current engine state to a JSON file (default hint: `~/Desktop/hippocamp-export.json`).
- **Import snapshot** restores a previously exported backup. After a successful import the recall results update immediately.
- **Trigger backup** performs a one-off snapshot into the configured backup directory. By default Hippocamp writes to `~/.hippocamp/backups` (override with the `HIPPOCAMP_BACKUPS` env var).
- **Schedule** lets you pick the target directory, backup frequency (in minutes), and retention count for automatic snapshots. The default schedule runs every 30 minutes and keeps the 8 most recent files.

Each backup file is stable JSON compatible with `memory_cli` and `EngineSnapshot` helpers, so you can take them to another machine or check them into secure long-term storage.

## 5. Recovery Checklist

If you ever need to rebuild a workspace or roll back a bad ingest:

1. **Inspect available backups** inside `~/.hippocamp/backups` (or your configured directory). Files are named `memory-YYYYMMDDTHHMMSSsssZ.json` so the newest backup sorts last.
2. **Validate the snapshot** by running `memory_cli snapshot <path>` to copy the active store and ensure the CLI can parse it:

   ```bash
   cargo run --bin memory_cli -- snapshot /tmp/hippocamp-pre-restore.json \
     --store ~/.hippocamp/memory_store.json
   ```

3. **Rollback** using either the UI (Backups → Import snapshot) or the CLI:

   ```bash
   cargo run --bin memory_cli -- rollback ~/.hippocamp/backups/memory-20240101T120001000Z.json \
     --store ~/.hippocamp/memory_store.json \
     --backup ~/.hippocamp/backups/manual-pre-rollback.json
   ```

   The optional `--backup` flag writes the current store aside before restoring.
4. **Re-run Recall** in the desktop shell to verify the data set looks correct. The Results list includes metadata and source trace details to confirm the right memories returned.

Backups are simple files—keep confidential copies in an encrypted location (e.g., FileVault, 1Password, or Syncthing) if they contain private data.

## 6. Baseline Performance Snapshot

The Criterion benchmark under `benches/memory.rs` has been ported to the new engine. Run it with a shorter warm-up/measurement cycle to capture a quick baseline:

```bash
cargo bench --bench memory -- --warm-up-time 1 --measurement-time 1
```

On an Apple M2 Pro this produced:

| Benchmark        | Mean          | Notes                                  |
| ---------------- | ------------- | -------------------------------------- |
| `engine_remember`| ~313 ns       | Includes engine construction per iter. |
| `engine_recall`  | ~1.66 µs      | Ingests 4 memories and recalls Top-3.  |

Record your own numbers (and CPU/GPU details) in future runs to spot regressions as we iterate on the memory engine.
