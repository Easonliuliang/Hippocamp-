#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use hippocamp::memory::{
    BackupConfig, BackupScheduler, BackupStatus, BackupSummary, Engine, EngineSnapshot, Metadata,
    ResultItem,
};
use hippocamp::observer::{ObserverConfig, ObserverHandle, ObserverStatus};
use serde::Deserialize;
use std::env;
use std::fs;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::time::Duration;

struct AppState {
    engine: Arc<Mutex<Engine>>,
    observer: ObserverHandle,
    backups: BackupScheduler,
}

#[tauri::command]
fn hello_world(name: Option<String>) -> String {
    format!("Hello, {}!", name.unwrap_or_else(|| "Hippocamp".into()))
}

#[tauri::command]
fn remember(
    state: tauri::State<'_, AppState>,
    text: String,
    metadata: Option<Metadata>,
) -> Result<String, String> {
    let cleaned = text.trim();
    if cleaned.is_empty() {
        return Err("Cannot remember empty text.".to_string());
    }

    let mut engine = state
        .engine
        .lock()
        .map_err(|_| "Engine state poisoned".to_string())?;
    Ok(engine.remember(cleaned, metadata.unwrap_or_default()))
}

#[tauri::command]
fn recall(
    state: tauri::State<'_, AppState>,
    query: String,
    k: Option<usize>,
) -> Result<Vec<ResultItem>, String> {
    let cleaned = query.trim();
    if cleaned.is_empty() {
        return Ok(Vec::new());
    }

    let requested = k.unwrap_or(5);
    let clamped = requested.clamp(1, 50);
    let engine = state
        .engine
        .lock()
        .map_err(|_| "Engine state poisoned".to_string())?;
    Ok(engine.recall(cleaned, clamped))
}

#[tauri::command]
fn observer_status(state: tauri::State<'_, AppState>) -> ObserverStatus {
    state.observer.status()
}

#[tauri::command]
fn observer_pause(state: tauri::State<'_, AppState>) -> Result<bool, String> {
    state
        .observer
        .pause()
        .map_err(|error| format!("failed to pause observer: {}", error))
}

#[tauri::command]
fn observer_resume(state: tauri::State<'_, AppState>) -> Result<bool, String> {
    state
        .observer
        .resume()
        .map_err(|error| format!("failed to resume observer: {}", error))
}

#[tauri::command]
fn export_memories(state: tauri::State<'_, AppState>, path: String) -> Result<String, String> {
    let target = PathBuf::from(path);
    if let Some(parent) = target.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent)
                .map_err(|error| format!("failed to create export directory: {error}"))?;
        }
    }

    let snapshot = {
        let engine = state
            .engine
            .lock()
            .map_err(|_| "Engine state poisoned".to_string())?;
        engine.snapshot()
    };

    snapshot
        .save(&target)
        .map_err(|error| format!("failed to write export: {error}"))?;
    Ok(target.display().to_string())
}

#[tauri::command]
fn import_memories(state: tauri::State<'_, AppState>, path: String) -> Result<usize, String> {
    let snapshot = EngineSnapshot::load(&path)
        .map_err(|error| format!("failed to load snapshot: {error}"))?;
    let record_count = snapshot.records.len();

    let mut engine = state
        .engine
        .lock()
        .map_err(|_| "Engine state poisoned".to_string())?;
    engine.restore_snapshot(snapshot);
    Ok(record_count)
}

#[tauri::command]
fn trigger_backup(state: tauri::State<'_, AppState>) -> Result<BackupSummary, String> {
    state
        .backups
        .trigger_now()
        .map_err(|error| format!("failed to trigger backup: {error}"))
}

#[tauri::command]
fn get_backup_status(state: tauri::State<'_, AppState>) -> Result<BackupStatus, String> {
    state
        .backups
        .status()
        .map_err(|error| format!("failed to load backup status: {error}"))
}

#[derive(Debug, Deserialize)]
struct BackupScheduleRequest {
    directory: Option<String>,
    interval_minutes: Option<u64>,
    retain: Option<usize>,
}

#[tauri::command]
fn update_backup_schedule(
    state: tauri::State<'_, AppState>,
    request: BackupScheduleRequest,
) -> Result<BackupStatus, String> {
    let mut config = state
        .backups
        .config()
        .map_err(|error| format!("failed to fetch backup config: {error}"))?;

    if let Some(directory) = request.directory {
        config.directory = PathBuf::from(directory);
    }
    if let Some(minutes) = request.interval_minutes {
        let clamped = minutes.max(1);
        config.interval = Duration::from_secs(clamped * 60);
    }
    if let Some(retain) = request.retain {
        config.retain = retain.max(1);
    }

    state
        .backups
        .update(config)
        .map_err(|error| format!("failed to update backup schedule: {error}"))?;

    state
        .backups
        .status()
        .map_err(|error| format!("failed to load backup status: {error}"))
}

fn default_backup_dir() -> PathBuf {
    if let Ok(path) = env::var("HIPPOCAMP_BACKUPS") {
        return PathBuf::from(path);
    }

    env::var("HOME")
        .map(PathBuf::from)
        .map(|home| home.join(".hippocamp").join("backups"))
        .unwrap_or_else(|_| PathBuf::from("backups"))
}

fn main() {
    let engine = Arc::new(Mutex::new(Engine::default()));
    let observer = ObserverHandle::start(Arc::clone(&engine), ObserverConfig::default())
        .expect("failed to start filesystem observer");
    let backups = BackupScheduler::start(
        Arc::clone(&engine),
        BackupConfig::new(default_backup_dir()),
    )
    .expect("failed to start backup scheduler");

    tauri::Builder::default()
        .manage(AppState {
            engine,
            observer,
            backups,
        })
        .invoke_handler(tauri::generate_handler![
            hello_world,
            remember,
            recall,
            observer_status,
            observer_pause,
            observer_resume,
            export_memories,
            import_memories,
            trigger_backup,
            get_backup_status,
            update_backup_schedule
        ])
        .run(tauri::generate_context!())
        .expect("error while running Hippocamp Tauri application");
}
