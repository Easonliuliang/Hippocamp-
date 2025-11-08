use clap::{Parser, Subcommand};
use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use thiserror::Error;

use hippocamp::memory::EngineSnapshot;

#[derive(Parser, Debug)]
#[command(author, version, about = "Manage Hippocamp memory snapshots", long_about = None)]
struct Cli {
    /// Override the active memory store path (defaults to ~/.hippocamp/memory_store.json)
    #[arg(long, global = true)]
    store: Option<PathBuf>,

    #[command(subcommand)]
    command: Command,
}

#[derive(Subcommand, Debug)]
enum Command {
    /// Persist the current memory store state into a snapshot file
    Snapshot {
        /// Path to write the snapshot file (e.g. snapshots/2024-01-01.json)
        #[arg(value_name = "PATH")]
        output: PathBuf,
    },
    /// Replace the active memory store with a snapshot
    Rollback {
        /// Snapshot file to restore from
        #[arg(value_name = "PATH")]
        snapshot: PathBuf,
        /// Optional backup path for the current store before rollback
        #[arg(long)]
        backup: Option<PathBuf>,
    },
}

#[derive(Debug, Error)]
enum CliError {
    #[error("memory store not found at {0}")]
    StoreMissing(String),
    #[error("io error: {0}")]
    Io(#[from] std::io::Error),
}

fn main() {
    if let Err(err) = run() {
        eprintln!("error: {err}");
        std::process::exit(1);
    }
}

fn run() -> Result<(), CliError> {
    let cli = Cli::parse();
    let store_path = cli.store.unwrap_or_else(default_store_path);

    match cli.command {
        Command::Snapshot { output } => snapshot_command(&store_path, &output),
        Command::Rollback { snapshot, backup } => {
            rollback_command(&store_path, &snapshot, backup.as_ref())
        }
    }
}

fn snapshot_command(store: &Path, output: &Path) -> Result<(), CliError> {
    if !store.exists() {
        return Err(CliError::StoreMissing(store.display().to_string()));
    }

    let snapshot = EngineSnapshot::load(store)?;
    ensure_parent_dir(output)?;
    snapshot.save(output)?;
    println!("Snapshot saved to {}", output.display());
    Ok(())
}

fn rollback_command(
    store: &Path,
    snapshot_path: &Path,
    backup: Option<&PathBuf>,
) -> Result<(), CliError> {
    if !snapshot_path.exists() {
        return Err(CliError::StoreMissing(snapshot_path.display().to_string()));
    }

    let snapshot = EngineSnapshot::load(snapshot_path)?;

    if let Some(backup_path) = backup {
        ensure_parent_dir(backup_path)?;
        if store.exists() {
            fs::copy(store, backup_path)?;
            println!("Current store backed up to {}", backup_path.display());
        }
    }

    ensure_parent_dir(store)?;
    snapshot.save(store)?;
    println!("Store restored from snapshot {}", snapshot_path.display());
    Ok(())
}

fn ensure_parent_dir(path: &Path) -> Result<(), CliError> {
    if let Some(parent) = path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent)?;
        }
    }
    Ok(())
}

fn default_store_path() -> PathBuf {
    env::var("HIPPOCAMP_STORE")
        .map(PathBuf::from)
        .unwrap_or_else(|_| {
            env::var("HOME")
                .map(PathBuf::from)
                .map(|home| home.join(".hippocamp").join("memory_store.json"))
                .unwrap_or_else(|_| PathBuf::from("memory_store.json"))
        })
}
