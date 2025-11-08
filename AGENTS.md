# Repository Guidelines

## Project Structure & Module Organization
- `src/`: Rust memory core; split features into submodules such as `ingest`, `store`, and `bridge` to keep domain logic isolated.
- `src-tauri/`: Tauri harness, command handlers, and desktop configuration; keep bindings thin and delegate heavy work back to `src/`.
- `web/`: Front-end shell served by Tauri; colocate React/Vite components, hooks, and styles in feature folders.
- `extensions/vscode/`: VS Code companion extension (backup + snapshot commands) – keep activation lightweight and reuse existing CLI flows.
- `tests/`: Cross-crate integration tests and fixtures (e.g., sample workspaces under `tests/fixtures`).
- `assets/`: Static icons, onboarding copy, and demo workspaces; store large binaries with Git LFS when needed.
- Keep private configs in `.env`; publish defaults via `.env.example`.

## Build, Test, and Development Commands
- `npm install` / `npm ci`: install JavaScript dependencies for the desktop shell (root) and run `npm ci --prefix web` for the front-end bundle.
- `npm run tauri:dev`: launch the desktop app with hot reload for both Rust and front-end layers.
- `npm run tauri:build`: produce a signed desktop bundle for release verification.
- `npm run lint`, `npm run test`, `npm run build`: lint (tsc), run Vitest, and build the React shell.
- `cargo fmt --all`: apply rustfmt before submitting patches; use `--check` in CI.
- `cargo clippy --all-targets --all-features -D warnings`: enforce Rust lint standards; treat warnings as errors.
- `cargo test --all-features`: run Rust unit and integration tests, including the memory engine.
- `cargo bench --bench memory -- --warm-up-time 0.5 --measurement-time 0.5`: capture Criterion data for recall/remember hot paths.
- `node scripts/check_bench.js`: enforce perf budgets defined in `benches/perf_budget.json`.

## Coding Style & Naming Conventions
- Rust: follow `rustfmt` defaults (4-space indent, 100 char lines); modules and files use `snake_case`, types use `PascalCase`, async functions favor verb-first names (`ingest_vector`).
- TypeScript/React: 2-space indent, `PascalCase` components, `camelCase` hooks/utilities, and CSS modules with `kebab-case` filenames. Shared utilities (e.g., metadata parsing) live under `web/src/utils/`.
- Configuration keys stay uppercase with underscores; sample configs live next to implementation files.

## Testing Guidelines
- Place Rust unit tests inline with modules (`mod tests`) and broader scenarios under `tests/`; name functions `fn test_<intent>()`.
- Front-end tests live in `web/__tests__/` using Vitest + jsdom; mirror component names and suffix files with `.test.tsx`.
- Bench budgets should remain tight enough to detect regressions but loose enough to avoid flakiness (<10% headroom recommended).
- For memory recall scenarios, include seed data in `tests/fixtures/workspaces/<case>` and document expected recall results.
- Target >85% coverage for the Rust core (`cargo tarpaulin --out Html`) and verify UI smoke flows with `npm run test -- --runInBand`.

## Commit & Pull Request Guidelines
- Use Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`) with present-tense summaries under 70 characters; mention the impacted area (`feat(memory): add embedding cache`).
- Squash work-in-progress commits before opening a PR; keep PRs scoped to a single feature or fix.
- PR descriptions must include context, a short validation checklist (`cargo test`, `npm run lint` results), linked issues, and UI screenshots or clips when behavior changes.
- Draft PRs early for discussion, and convert to ready-for-review only when checks pass locally.

## Security & Configuration Tips
- Never commit populated `.env` files or workspace snapshots containing private data; scrub sensitive paths before sharing fixtures.
- The local vector store defaults to `~/.hippocamp/memory`; avoid hard-coding absolute paths.
- Automated backups land in `~/.hippocamp/backups` (or the configured directory); encrypt before syncing to shared storage.
- Review third-party crates and npm packages for permissive licenses before introducing them, and document any network access toggles in PR notes.
