use crate::memory::engine::Engine;
use crossbeam_channel::{unbounded, Receiver, Sender};
use serde::Serialize;
use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use thiserror::Error;
use time::macros::format_description;
use time::OffsetDateTime;

const TIMESTAMP_FORMAT: &[time::format_description::FormatItem<'static>] =
    format_description!("[year][month][day]T[hour][minute][second][subsecond digits:3]Z");

#[derive(Debug, Clone)]
pub struct BackupConfig {
    pub directory: PathBuf,
    pub interval: Duration,
    pub retain: usize,
}

impl BackupConfig {
    pub fn new(directory: PathBuf) -> Self {
        Self {
            directory,
            interval: Duration::from_secs(30 * 60),
            retain: 8,
        }
    }

    pub fn interval_secs(&self) -> u64 {
        self.interval.as_secs()
    }
}

impl Default for BackupConfig {
    fn default() -> Self {
        Self::new(PathBuf::new())
    }
}

#[derive(Debug, Error)]
pub enum BackupError {
    #[error("engine lock poisoned")]
    LockPoisoned,
    #[error("io error: {0}")]
    Io(#[from] io::Error),
    #[error("scheduler offline")]
    Offline,
}

#[derive(Debug, Clone)]
struct BackupOutcome {
    path: PathBuf,
    record_count: usize,
    timestamp: SystemTime,
}

#[derive(Debug, Clone, Serialize)]
pub struct BackupSummary {
    pub path: String,
    pub record_count: usize,
    pub timestamp_ms: u128,
}

#[derive(Debug, Clone, Serialize)]
pub struct BackupStatus {
    pub directory: String,
    pub interval_secs: u64,
    pub retain: usize,
    pub last_backup: Option<BackupSummary>,
    pub last_error: Option<String>,
}

#[derive(Debug)]
enum BackupCommand {
    Trigger(Sender<Result<BackupOutcome, BackupError>>),
    UpdateConfig(BackupConfig),
}

#[derive(Debug, Default)]
struct BackupState {
    config: BackupConfig,
    last_backup: Option<BackupOutcome>,
    last_error: Option<String>,
}

pub struct BackupScheduler {
    command_tx: Sender<BackupCommand>,
    state: Arc<Mutex<BackupState>>,
}

impl Clone for BackupScheduler {
    fn clone(&self) -> Self {
        Self {
            command_tx: self.command_tx.clone(),
            state: Arc::clone(&self.state),
        }
    }
}

impl BackupScheduler {
    pub fn start(engine: Arc<Mutex<Engine>>, config: BackupConfig) -> Result<Self, BackupError> {
        fs::create_dir_all(&config.directory)?;

        let (command_tx, command_rx) = unbounded();
        let state = Arc::new(Mutex::new(BackupState {
            config: config.clone(),
            ..Default::default()
        }));
        let thread_state = Arc::clone(&state);

        thread::Builder::new()
            .name("hippocamp-backup".into())
            .spawn(move || {
                backup_loop(engine, command_rx, thread_state, config);
            })
            .map_err(io::Error::other)?;

        Ok(Self { command_tx, state })
    }

    pub fn trigger_now(&self) -> Result<BackupSummary, BackupError> {
        let (reply_tx, reply_rx) = unbounded();
        self.command_tx
            .send(BackupCommand::Trigger(reply_tx))
            .map_err(|_| BackupError::Offline)?;

        let outcome = reply_rx.recv().map_err(|_| BackupError::Offline)??;
        self.update_state_with_outcome(Some(outcome.clone()), None)?;
        Ok(summary_from_outcome(&outcome))
    }

    pub fn update(&self, config: BackupConfig) -> Result<(), BackupError> {
        fs::create_dir_all(&config.directory)?;
        self.command_tx
            .send(BackupCommand::UpdateConfig(config.clone()))
            .map_err(|_| BackupError::Offline)?;
        self.update_state_with_outcome(None, None)?;
        let mut guard = self.state.lock().map_err(|_| BackupError::LockPoisoned)?;
        guard.config = config;
        Ok(())
    }

    pub fn status(&self) -> Result<BackupStatus, BackupError> {
        let guard = self.state.lock().map_err(|_| BackupError::LockPoisoned)?;
        Ok(BackupStatus {
            directory: guard.config.directory.display().to_string(),
            interval_secs: guard.config.interval_secs(),
            retain: guard.config.retain,
            last_backup: guard.last_backup.as_ref().map(summary_from_outcome),
            last_error: guard.last_error.clone(),
        })
    }

    pub fn config(&self) -> Result<BackupConfig, BackupError> {
        let guard = self.state.lock().map_err(|_| BackupError::LockPoisoned)?;
        Ok(guard.config.clone())
    }

    fn update_state_with_outcome(
        &self,
        outcome: Option<BackupOutcome>,
        error: Option<String>,
    ) -> Result<(), BackupError> {
        let mut guard = self.state.lock().map_err(|_| BackupError::LockPoisoned)?;
        if let Some(outcome) = outcome {
            guard.last_backup = Some(outcome);
            guard.last_error = None;
        }
        if let Some(err) = error {
            guard.last_error = Some(err);
        }
        Ok(())
    }
}

fn summary_from_outcome(outcome: &BackupOutcome) -> BackupSummary {
    let timestamp_ms = outcome
        .timestamp
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_millis())
        .unwrap_or_default();
    BackupSummary {
        path: outcome.path.display().to_string(),
        record_count: outcome.record_count,
        timestamp_ms,
    }
}

fn backup_loop(
    engine: Arc<Mutex<Engine>>,
    command_rx: Receiver<BackupCommand>,
    state: Arc<Mutex<BackupState>>,
    mut config: BackupConfig,
) {
    loop {
        if config.interval.is_zero() {
            match command_rx.recv() {
                Ok(command) => {
                    let previous_interval = config.interval;
                    if !handle_command(&engine, &state, &mut config, command, previous_interval) {
                        break;
                    }
                }
                Err(_) => break,
            }
        } else {
            match command_rx.recv_timeout(config.interval) {
                Ok(command) => {
                    let previous_interval = config.interval;
                    if !handle_command(&engine, &state, &mut config, command, previous_interval) {
                        break;
                    }
                }
                Err(crossbeam_channel::RecvTimeoutError::Timeout) => {
                    match run_backup(&engine, &config) {
                        Ok(outcome) => {
                            let _ = update_state(&state, &outcome, &config);
                        }
                        Err(err) => {
                            let _ = record_error(&state, err.to_string());
                        }
                    }
                }
                Err(crossbeam_channel::RecvTimeoutError::Disconnected) => break,
            }
        }
    }
}

fn handle_command(
    engine: &Arc<Mutex<Engine>>,
    state: &Arc<Mutex<BackupState>>,
    config: &mut BackupConfig,
    command: BackupCommand,
    previous_interval: Duration,
) -> bool {
    match command {
        BackupCommand::Trigger(reply_tx) => {
            let result = run_backup(engine, config);
            if let Err(err) = result {
                let _ = record_error(state, err.to_string());
                let _ = reply_tx.send(Err(err));
            } else if let Ok(outcome) = result {
                let _ = reply_tx.send(Ok(outcome.clone()));
                let _ = update_state(state, &outcome, config);
            }
            true
        }
        BackupCommand::UpdateConfig(new_config) => {
            *config = new_config.clone();
            if let Err(err) = fs::create_dir_all(&config.directory) {
                let _ = record_error(state, err.to_string());
            } else {
                let mut guard = state.lock().expect("backup state poisoned");
                guard.config = config.clone();
            }
            if let Err(err) = prune_old_backups(&config.directory, config.retain) {
                let _ = record_error(state, err.to_string());
            }
            if previous_interval.is_zero() && !config.interval.is_zero() {
                // Wake up immediately to honour new schedule.
                match run_backup(engine, config) {
                    Ok(outcome) => {
                        let _ = update_state(state, &outcome, config);
                    }
                    Err(err) => {
                        let _ = record_error(state, err.to_string());
                    }
                }
            }
            true
        }
    }
}

fn run_backup(
    engine: &Arc<Mutex<Engine>>,
    config: &BackupConfig,
) -> Result<BackupOutcome, BackupError> {
    fs::create_dir_all(&config.directory)?;
    let snapshot = {
        let guard = engine.lock().map_err(|_| BackupError::LockPoisoned)?;
        guard.snapshot()
    };

    let timestamp = OffsetDateTime::now_utc();
    let formatted = timestamp
        .format(&TIMESTAMP_FORMAT)
        .unwrap_or_else(|_| timestamp.unix_timestamp().to_string());
    let path = config.directory.join(format!("memory-{}.json", formatted));

    snapshot.save(&path)?;
    prune_old_backups(&config.directory, config.retain)?;

    Ok(BackupOutcome {
        path,
        record_count: snapshot.records.len(),
        timestamp: SystemTime::now(),
    })
}

fn prune_old_backups(directory: &Path, retain: usize) -> io::Result<()> {
    if retain == 0 {
        return Ok(());
    }

    let mut entries: Vec<(PathBuf, SystemTime)> = fs::read_dir(directory)?
        .filter_map(|entry| entry.ok())
        .filter_map(|entry| {
            let meta = entry.metadata().ok()?;
            if meta.is_file() {
                Some((entry.path(), meta.modified().ok()?))
            } else {
                None
            }
        })
        .collect();

    entries.sort_by(|a, b| b.1.cmp(&a.1));

    for (path, _) in entries.into_iter().skip(retain) {
        let _ = fs::remove_file(path);
    }

    Ok(())
}

fn update_state(
    state: &Arc<Mutex<BackupState>>,
    outcome: &BackupOutcome,
    config: &BackupConfig,
) -> Result<(), BackupError> {
    let mut guard = state.lock().map_err(|_| BackupError::LockPoisoned)?;
    guard.last_backup = Some(outcome.clone());
    guard.last_error = None;
    guard.config = config.clone();
    Ok(())
}

fn record_error(state: &Arc<Mutex<BackupState>>, error: String) -> Result<(), BackupError> {
    let mut guard = state.lock().map_err(|_| BackupError::LockPoisoned)?;
    guard.last_error = Some(error);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::memory::Metadata;
    use std::thread;
    use tempfile::tempdir;

    #[test]
    fn test_trigger_now_creates_backup() {
        let dir = tempdir().expect("tempdir");
        let engine = Arc::new(Mutex::new(Engine::default()));
        {
            let mut guard = engine.lock().unwrap();
            guard.remember("Test memory", Metadata::default());
        }

        let mut config = BackupConfig::new(dir.path().to_path_buf());
        config.interval = Duration::from_secs(0);
        config.retain = 2;

        let scheduler =
            BackupScheduler::start(Arc::clone(&engine), config.clone()).expect("start scheduler");
        let summary = scheduler.trigger_now().expect("trigger backup");

        let backup_path = PathBuf::from(&summary.path);
        assert!(backup_path.exists(), "backup file should exist");
        assert!(summary.record_count >= 1, "backup should report records");

        let status = scheduler.status().expect("status");
        assert_eq!(status.retain, config.retain);
        assert!(status.last_backup.is_some());
    }

    #[test]
    fn test_retention_prunes_old_backups() {
        let dir = tempdir().expect("tempdir");
        let engine = Arc::new(Mutex::new(Engine::default()));
        {
            let mut guard = engine.lock().unwrap();
            guard.remember("Retention", Metadata::default());
        }

        let mut config = BackupConfig::new(dir.path().to_path_buf());
        config.interval = Duration::from_secs(0);
        config.retain = 1;

        let scheduler =
            BackupScheduler::start(Arc::clone(&engine), config).expect("start scheduler");

        scheduler.trigger_now().expect("first backup");
        thread::sleep(Duration::from_millis(10));
        scheduler.trigger_now().expect("second backup");

        let files: Vec<_> = fs::read_dir(dir.path())
            .expect("read dir")
            .filter_map(|entry| entry.ok())
            .filter(|entry| entry.metadata().map(|meta| meta.is_file()).unwrap_or(false))
            .collect();
        assert_eq!(files.len(), 1, "only most recent backup retained");
    }
}
