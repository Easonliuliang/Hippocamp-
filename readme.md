
# 🧠 Hippocamp · 海马体

> Your Sovereign Memory Agent. The cure for AI Amnesia. <br />
> A local-first, workspace-aware RAG engine that gives your LLMs a persistent, private memory.

---

[//]: # (Badges - TODO: Replace placeholders after setting up CI/CD)
<p align="center">
  <a href="https://github.com/aether-os/hippocamp/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/aether-os/hippocamp/ci.yml?style=for-the-badge&label=CI" alt="CI" />
  </a>
  <img src="https://img.shields.io/badge/benchmarks-budget%20guarded-4caf50?style=for-the-badge" alt="Benchmarks" />
  <img src="https://img.shields.io/badge/version-v0.1.x-blue?style=for-the-badge" alt="Version" />
  <img src="https://img.shields.io/badge/license-MIT-lightgrey?style=for-the-badge" alt="License" />
</p>

---

[//]: # (Visual Demo - TODO: Replace with an actual GIF of the workflow)
<p align="center">
  <img src="https://user-images.githubusercontent.com/.../hippocamp-demo.gif" alt="Hippocamp Demo GIF" />
  <br />
  <em>(A GIF demonstrating Hippocamp silently observing code changes and automatically injecting relevant context into an LLM query, resulting in a highly accurate, personalized answer.)</em>
</p>

---

## The Problem: AI Has No Memory

Large Language Models are brilliant but forgetful. Every conversation starts from scratch. They don't remember your project's architecture, your coding style, or the clever solution you found last week. You are constantly re-explaining context, wasting time and mental energy.

We are forced to feed our private data to third-party platforms, hoping their "custom instructions" are enough, losing control and sovereignty over our own knowledge.

## The Solution: A Sovereign Second Brain

**Hippocamp** is not another chat application. It is a silent, local-first agent that acts as your AI's long-term memory.

It observes your work, learns your context, and automatically augments your interactions with any LLM, giving it the background it needs to be a true collaborator. Your knowledge remains private, on your machine, forever.

> **Our Philosophy:** Like its namesake in the brain, Hippocamp works silently in the background, turning the stream of your work into durable, accessible memories. It is **lightweight, focused, and designed with clever simplicity.**

---

## Core Concepts

*   🧠 **Sovereign Memory Core:** All your data—code, notes, conversations—is processed and stored locally in a vector database. You own your memory.
*   👀 **Workspace-Aware Observer:** Hippocamp monitors your project files, automatically learning from every change you make without interrupting your flow.
*   🔌 **Model-Agnostic Bridge:** Use any LLM you want—OpenAI, Claude, Llama, or a local model. Hippocamp acts as a universal translator, injecting relevant context into your queries *before* they are sent.
*   🚀 **Retrieval-Augmented Generation (RAG):** We don't train models. We provide them with perfect, just-in-time information from your private memory, making them exponentially more useful.

---

## 🗂 Memory Browser Highlights (v0.1.1)

- **Multi-language UI:** Toggle English ↔︎ 中文 instantly—every label, status message, and tooltip is localised.
- **Smarter discovery:** Filter recall results by metadata source, observer ingest kind, score threshold, or fuzzy text.
- **Source trace:** Each result links back to recent ingest events, showing file paths, hashes, and timestamps so you can trust the provenance.

## 🔄 Import, Export, & Automated Backups

- Export the active memory engine to a portable JSON snapshot.
- Import snapshots to roll back to a known-good state (with automatic safety copies of the current store).
- Schedule background backups with retention policies—defaults to `~/.hippocamp/backups` every 30 minutes with eight snapshots kept.
- Performance budgets guard the engine with Criterion benchmarks; regressions fail the build and surface in GitHub Actions summaries.

## 🧩 VS Code Companion

A new extension lives in `extensions/vscode/`:

- `Hippocamp: Trigger Backup` runs `memory_cli snapshot` and drops timestamped JSON files.
- `Hippocamp: Import Snapshot` restores snapshots and stashes pre-restore stores automatically.
- Status-bar shortcut and output channel keep logs close to where you work.

Launch the extension development host via **Run → Start Debugging** from the `extensions/vscode` folder.

---

## 🚀 Getting Started

### Bootstrap the toolchain

The repo ships with a helper script that installs Rust stable, Node.js ≥18, and the macOS packages Tauri depends on.

```bash
./scripts/dev_setup.sh
# use --check to validate without installing
./scripts/dev_setup.sh --check
```

### Prewarm dependencies

Fetch JavaScript and Rust dependencies plus print the versions detected on your system.

```bash
./scripts/prewarm.sh
```

### Configure environment variables

Copy `.env.example` to `.env` and fill in API keys or local model endpoints. The example covers common providers (OpenAI, Anthropic, Azure) as well as local bridge configuration. The populated `.env` is ignored by Git.

```bash
cp .env.example .env
```

## Development Workflow

### Manual Memory Engine (v0.1)

The initial memory engine ships with a manual desktop console that wraps the new vector store. Follow the [manual walkthrough](docs/manual_memory.md) to:

- Launch the Tauri shell (`npm run tauri:dev`).
- Store snippets with optional metadata.
- Recall the Top-K most relevant memories using cosine similarity.
- Capture quick performance baselines with the updated Criterion benchmark.

### Run the desktop shell

```bash
npm run tauri:dev
```

### Build a release bundle

```bash
npm run tauri:build
```

### Quality gates

```bash
cargo fmt --all
cargo clippy --all-targets --all-features -D warnings
cargo test --all-features
cargo bench --bench memory -- --warm-up-time 0.5 --measurement-time 0.5
node scripts/check_bench.js
npm run lint
npm run test
npm run build
```

### Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs two parallel jobs on every push and pull request:

- **Rust checks** – `fmt`, `clippy`, `cargo test`, Criterion benches, and `node scripts/check_bench.js` to enforce performance budgets (bench artefacts are uploaded automatically).
- **Web checks** – `npm ci` for root and `web/`, followed by `npm run lint`, `npm run test` (Vitest + jsdom), and `npm run build` to confirm the memory browser compiles.

Bench summaries are appended to the job summary so regressions are visible during review.

### Benchmarks

Criterion benchmarks live under `benches/`. Run them with:

```bash
cargo bench
```

Artifacts land in `target/criterion/`.

## Repository Layout

- `src/` — Sovereign memory core split into `ingest`, `store`, and `bridge` modules.
- `src-tauri/` — Tauri harness and command bindings.
- `web/` — React/Vite front-end shell.
- `benches/` — Criterion performance baselines (memory ingest & recall).
- `tests/` — Cross-crate integration tests and shared fixtures.
- `assets/` — Static icons, onboarding copy, and demo workspaces.

## Fixtures

Redacted sample workspaces live under `tests/fixtures/workspaces/`. They provide safe defaults for ingestion and recall tests without shipping private data.

## Troubleshooting

- `command not found: brew`: Install Homebrew first (`/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"`).
- `rustup: command not found`: Re-run `scripts/dev_setup.sh` or install from <https://rustup.rs>.
- `npm ERR!`: Ensure Node.js ≥18 is active (`node -v`). Re-open your terminal after switching versions.
- `cargo: command not found`: Add `$HOME/.cargo/bin` to your `PATH` or source `$HOME/.cargo/env`.
- Benchmark HTML missing: enable Criterion reports with `cargo bench -- --save-baseline`.

🗺️ Roadmap: The Path to Sentience
Hippocamp is being built in clear, focused stages.
* [✅] v0.1: The Lone Archivist
    * Core engine for manual text ingestion (remember).
    * Vectorization and storage in a local vector DB.
    * Core retrieval logic (recall) via Tauri commands.
* [🚧] v0.2: The Silent Observer
    * Implement file system watcher to monitor local project directories.
    * Automate ingestion of changed files.
    * Add file-type-aware content parsing (e.g., code vs. markdown).
* [⏳] v0.3: The Universal Translator
    * Create a local proxy server that mimics the OpenAI API.
    * Automatically perform RAG on incoming requests.
    * Seamlessly inject context and forward to the user's chosen LLM.
* [✨] v1.0: The Symbiotic Partner
    * A polished UI for managing memories and sources.
    * Integration with other tools (e.g., VS Code extension).
    * Optional, end-to-end encrypted cloud sync for your memory across devices.

🌌 Part of the AETHER OS Vision
Hippocamp is a foundational intelligent agent within the AETHER OS ecosystem. It provides the shared memory graph that will enable future agents—like Quantum Drop (data plane) and Prefrontal Cortex (planning)—to collaborate with deep, shared context.

🤝 Contributing
This is a project driven by a strong design philosophy. Contributions that align with the goals of being lightweight, local-first, and cleverly simple are highly welcome.
Please read our CONTRIBUTING.md for workflow details. Key principles:
* Fork the repo and create a feature branch.
* Write clean, well-documented code.
* Ensure your changes align with the project's roadmap and philosophy.

📜 License
This project is licensed under the MIT License. See the LICENSE file for details.
