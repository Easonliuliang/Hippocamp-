use crate::memory::{Engine, Metadata};
use crate::observer::adapters::{normalize, DocumentKind, NormalizedDocument};
use crossbeam_channel::{select, unbounded, Receiver, Sender};
use notify::{Config, Event, EventKind, RecommendedWatcher, RecursiveMode, Watcher};
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::{HashMap, HashSet, VecDeque};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

const DEFAULT_BATCH_WINDOW_MS: u64 = 300;
const DEFAULT_MAX_BATCH: usize = 48;
const DEFAULT_RECENT_CAPACITY: usize = 32;

#[derive(Clone, Debug)]
pub struct ObserverConfig {
    pub roots: Vec<PathBuf>,
    pub batch_window: Duration,
    pub max_batch: usize,
    pub recent_capacity: usize,
}

impl Default for ObserverConfig {
    fn default() -> Self {
        Self {
            roots: vec![std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."))],
            batch_window: Duration::from_millis(DEFAULT_BATCH_WINDOW_MS),
            max_batch: DEFAULT_MAX_BATCH,
            recent_capacity: DEFAULT_RECENT_CAPACITY,
        }
    }
}

impl ObserverConfig {
    fn normalized_roots(&self) -> Vec<PathBuf> {
        self.roots
            .iter()
            .filter_map(|root| match fs::canonicalize(root) {
                Ok(resolved) => Some(resolved),
                Err(_) if root.exists() => Some(root.clone()),
                Err(_) => None,
            })
            .collect()
    }
}

#[derive(Clone, Debug, Serialize)]
pub struct IngestEvent {
    pub memory_id: String,
    pub path: String,
    pub kind: DocumentKind,
    pub hash: String,
    pub timestamp_ms: u128,
}

#[derive(Clone, Debug, Serialize)]
pub struct ObserverStatusSnapshot {
    pub active: bool,
    pub watching: Vec<String>,
    pub pending_paths: usize,
    pub recent_ingests: Vec<IngestEvent>,
    pub last_error: Option<String>,
}

#[derive(Debug)]
pub enum ObserverError {
    AlreadyStopped,
    ThreadSpawn(std::io::Error),
    ChannelDisconnected,
}

impl std::fmt::Display for ObserverError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            ObserverError::AlreadyStopped => write!(f, "observer already stopped"),
            ObserverError::ThreadSpawn(err) => {
                write!(f, "failed to spawn observer thread: {}", err)
            }
            ObserverError::ChannelDisconnected => write!(f, "observer worker channel closed"),
        }
    }
}

impl std::error::Error for ObserverError {}

#[derive(Clone, Copy, Debug)]
enum ControlMessage {
    Pause,
    Resume,
    Shutdown,
}

struct ObserverShared {
    config: ObserverConfig,
    watch_roots: Vec<PathBuf>,
    active: bool,
    last_hashes: HashMap<PathBuf, String>,
    recent_ingests: VecDeque<IngestEvent>,
    pending_paths: usize,
    last_error: Option<String>,
}

impl ObserverShared {
    fn new(config: ObserverConfig) -> Self {
        let watch_roots = config.normalized_roots();
        Self {
            config,
            watch_roots,
            active: true,
            last_hashes: HashMap::new(),
            recent_ingests: VecDeque::new(),
            pending_paths: 0,
            last_error: None,
        }
    }
}

pub struct ObserverHandle {
    control_tx: Sender<ControlMessage>,
    shared: Arc<Mutex<ObserverShared>>,
    join_handle: Mutex<Option<thread::JoinHandle<()>>>,
}

impl ObserverHandle {
    pub fn start(
        engine: Arc<Mutex<Engine>>,
        config: ObserverConfig,
    ) -> Result<Self, ObserverError> {
        let shared = Arc::new(Mutex::new(ObserverShared::new(config.clone())));
        let (control_tx, control_rx) = unbounded::<ControlMessage>();
        let (event_tx, event_rx) = unbounded::<PathBuf>();

        let worker_shared = Arc::clone(&shared);
        let worker_config = config.clone();
        let worker_engine = Arc::clone(&engine);

        let join_handle = thread::Builder::new()
            .name("hippocamp-observer".into())
            .spawn(move || {
                run_observer_loop(
                    worker_shared,
                    worker_engine,
                    worker_config,
                    control_rx,
                    event_rx,
                    event_tx,
                );
            })
            .map_err(ObserverError::ThreadSpawn)?;

        // Fire up watchers on the same thread where run loop executes by sending
        // bootstrap configuration through control messages.
        // The run loop installs watchers immediately.
        Ok(Self {
            control_tx,
            shared,
            join_handle: Mutex::new(Some(join_handle)),
        })
    }

    pub fn pause(&self) -> Result<bool, ObserverError> {
        let mut state = self
            .shared
            .lock()
            .map_err(|_| ObserverError::ChannelDisconnected)?;
        if !state.active {
            return Ok(false);
        }
        state.active = false;
        drop(state);
        self.control_tx
            .send(ControlMessage::Pause)
            .map_err(|_| ObserverError::ChannelDisconnected)?;
        Ok(true)
    }

    pub fn resume(&self) -> Result<bool, ObserverError> {
        let mut state = self
            .shared
            .lock()
            .map_err(|_| ObserverError::ChannelDisconnected)?;
        if state.active {
            return Ok(false);
        }
        state.active = true;
        drop(state);
        self.control_tx
            .send(ControlMessage::Resume)
            .map_err(|_| ObserverError::ChannelDisconnected)?;
        Ok(true)
    }

    pub fn status(&self) -> ObserverStatusSnapshot {
        let state = self.shared.lock().expect("observer state poisoned");
        ObserverStatusSnapshot {
            active: state.active,
            watching: state
                .watch_roots
                .iter()
                .map(|path| path.display().to_string())
                .collect(),
            pending_paths: state.pending_paths,
            recent_ingests: state.recent_ingests.iter().cloned().collect(),
            last_error: state.last_error.clone(),
        }
    }

    pub fn shutdown(&self) -> Result<(), ObserverError> {
        let mut join_guard = self
            .join_handle
            .lock()
            .map_err(|_| ObserverError::ChannelDisconnected)?;
        if join_guard.is_none() {
            return Err(ObserverError::AlreadyStopped);
        }
        self.control_tx
            .send(ControlMessage::Shutdown)
            .map_err(|_| ObserverError::ChannelDisconnected)?;
        if let Some(handle) = join_guard.take() {
            let _ = handle.join();
        }
        Ok(())
    }
}

impl Drop for ObserverHandle {
    fn drop(&mut self) {
        let _ = self.shutdown();
    }
}

pub type ObserverStatus = ObserverStatusSnapshot;

fn run_observer_loop(
    shared: Arc<Mutex<ObserverShared>>,
    engine: Arc<Mutex<Engine>>,
    config: ObserverConfig,
    control_rx: Receiver<ControlMessage>,
    event_rx: Receiver<PathBuf>,
    event_tx: Sender<PathBuf>,
) {
    let mut watchers = initialize_watchers(shared.clone(), event_tx.clone(), &config);
    let mut pending = HashSet::<PathBuf>::new();
    let mut last_flush = Instant::now();
    let batch_window = config.batch_window;

    loop {
        let timeout = batch_window;
        select! {
            recv(control_rx) -> message => {
                match message {
                    Ok(ControlMessage::Pause) => {
                        last_flush = Instant::now();
                    }
                    Ok(ControlMessage::Resume) => {
                        last_flush = Instant::now();
                    }
                    Ok(ControlMessage::Shutdown) | Err(_) => {
                        watchers.clear();
                        return;
                    }
                }
            }
            recv(event_rx) -> path => {
                match path {
                    Ok(path) => {
                        if path.is_file() {
                            pending.insert(path);
                            update_pending(&shared, pending.len());
                        }
                    }
                    Err(_) => {
                        // Channel closed; terminate loop.
                        watchers.clear();
                        return;
                    }
                }
            }
            default(timeout) => {}
        }

        if last_flush.elapsed() >= batch_window {
            if !flush_pending(&shared, &engine, &config, &mut pending) {
                // When paused we still update the clock to avoid busy-waiting.
                last_flush = Instant::now();
            } else {
                last_flush = Instant::now();
            }
        }
    }
}

fn initialize_watchers(
    shared: Arc<Mutex<ObserverShared>>,
    event_tx: Sender<PathBuf>,
    config: &ObserverConfig,
) -> Vec<RecommendedWatcher> {
    let mut watchers = Vec::new();
    let roots = {
        let state = shared.lock().expect("observer state poisoned");
        state.watch_roots.clone()
    };

    for root in roots {
        if !root.exists() {
            set_last_error(
                &shared,
                format!("observer root does not exist: {}", root.display()),
            );
            continue;
        }

        let watch_path = root.clone();
        let display_root = watch_path.display().to_string();
        let shared_for_watcher = Arc::clone(&shared);
        let event_tx_for_watcher = event_tx.clone();
        let display_root_for_closure = display_root.clone();
        let mut watcher = match RecommendedWatcher::new(
            move |res: notify::Result<Event>| match res {
                Ok(event) => handle_event(&event_tx_for_watcher, &shared_for_watcher, event),
                Err(err) => set_last_error(
                    &shared_for_watcher,
                    format!("watch error at {}: {}", display_root_for_closure, err),
                ),
            },
            Config::default().with_poll_interval(config.batch_window),
        ) {
            Ok(watcher) => watcher,
            Err(err) => {
                set_last_error(
                    &shared,
                    format!("failed to create watcher for {}: {}", display_root, err),
                );
                continue;
            }
        };

        if let Err(err) = watcher.watch(&watch_path, RecursiveMode::Recursive) {
            set_last_error(
                &shared,
                format!("failed to watch {}: {}", display_root, err),
            );
            continue;
        }

        watchers.push(watcher);
    }

    watchers
}

fn handle_event(event_tx: &Sender<PathBuf>, shared: &Arc<Mutex<ObserverShared>>, event: Event) {
    if !matches!(
        event.kind,
        EventKind::Create(_) | EventKind::Modify(_) | EventKind::Any
    ) {
        return;
    }

    for path in event.paths {
        if let Err(err) = event_tx.send(path) {
            set_last_error(shared, format!("failed to enqueue path: {}", err));
        }
    }
}

fn flush_pending(
    shared: &Arc<Mutex<ObserverShared>>,
    engine: &Arc<Mutex<Engine>>,
    config: &ObserverConfig,
    pending: &mut HashSet<PathBuf>,
) -> bool {
    let active = {
        let state = shared.lock().expect("observer state poisoned");
        state.active
    };

    if !active {
        return false;
    }

    if pending.is_empty() {
        return true;
    }

    let to_process: Vec<PathBuf> = pending.drain().take(config.max_batch).collect();
    update_pending(shared, pending.len());

    let mut normalized = Vec::<(NormalizedDocument, String)>::new();
    for path in to_process {
        match fs::read_to_string(&path) {
            Ok(raw) => {
                if let Some(doc) = normalize(&path, &raw) {
                    let hash = compute_hash(&raw);
                    if is_duplicate(shared, &path, &hash) {
                        continue;
                    }
                    track_hash(shared, path.clone(), hash.clone());
                    normalized.push((doc, hash));
                }
            }
            Err(err) => {
                set_last_error(
                    shared,
                    format!("failed to read {}: {}", path.display(), err),
                );
            }
        }
    }

    if normalized.is_empty() {
        return true;
    }

    let mut engine_guard = match engine.lock() {
        Ok(guard) => guard,
        Err(_) => {
            set_last_error(shared, "engine poisoned".to_string());
            return false;
        }
    };

    for (doc, hash) in normalized {
        let mut metadata: Metadata = Metadata::new();
        metadata.insert("source".to_string(), doc.path.display().to_string());
        metadata.insert("kind".to_string(), doc.kind.as_str().to_string());
        metadata.insert("hash".to_string(), hash.clone());
        metadata.insert("observer".to_string(), "filesystem".to_string());

        let memory_id = engine_guard.remember(&doc.text, metadata);
        record_ingest(shared, memory_id, &doc, hash);
    }

    true
}

fn compute_hash(raw: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(raw.as_bytes());
    let digest = hasher.finalize();
    format!("{:x}", digest)
}

fn is_duplicate(shared: &Arc<Mutex<ObserverShared>>, path: &Path, hash: &str) -> bool {
    let state = shared.lock().expect("observer state poisoned");
    state
        .last_hashes
        .get(path)
        .map(|existing| existing == hash)
        .unwrap_or(false)
}

fn track_hash(shared: &Arc<Mutex<ObserverShared>>, path: PathBuf, hash: String) {
    let mut state = shared.lock().expect("observer state poisoned");
    state.last_hashes.insert(path, hash);
}

fn record_ingest(
    shared: &Arc<Mutex<ObserverShared>>,
    memory_id: String,
    doc: &NormalizedDocument,
    hash: String,
) {
    let mut state = shared.lock().expect("observer state poisoned");
    let event = IngestEvent {
        memory_id,
        path: doc.path.display().to_string(),
        kind: doc.kind.clone(),
        hash,
        timestamp_ms: now_ms(),
    };
    state.recent_ingests.push_front(event);
    while state.recent_ingests.len() > state.config.recent_capacity {
        state.recent_ingests.pop_back();
    }
}

fn update_pending(shared: &Arc<Mutex<ObserverShared>>, pending: usize) {
    if let Ok(mut state) = shared.lock() {
        state.pending_paths = pending;
    }
}

fn set_last_error(shared: &Arc<Mutex<ObserverShared>>, message: String) {
    if let Ok(mut state) = shared.lock() {
        state.last_error = Some(message);
    }
}

fn now_ms() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_millis())
        .unwrap_or_default()
}
