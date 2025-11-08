use hippocamp::memory::Engine;
use hippocamp::observer::{ObserverConfig, ObserverHandle};
use sha2::{Digest, Sha256};
use std::fs;
use std::path::Path;
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};

fn wait_for(timeout: Duration, mut check: impl FnMut() -> bool) -> bool {
    let start = Instant::now();
    while start.elapsed() < timeout {
        if check() {
            return true;
        }
        thread::sleep(Duration::from_millis(50));
    }
    false
}

fn hash(content: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(content.as_bytes());
    format!("{:x}", hasher.finalize())
}

fn start_observer(root: &Path) -> (ObserverHandle, Arc<Mutex<Engine>>) {
    let engine = Arc::new(Mutex::new(Engine::default()));
    let config = ObserverConfig {
        roots: vec![root.to_path_buf()],
        batch_window: Duration::from_millis(120),
        ..ObserverConfig::default()
    };
    let observer =
        ObserverHandle::start(Arc::clone(&engine), config).expect("observer should start");
    // Allow watcher thread to initialize.
    thread::sleep(Duration::from_millis(250));
    (observer, engine)
}

#[test]
fn observer_ingests_markdown_file() {
    let temp = tempfile::tempdir().expect("tempdir");
    let (observer, engine) = start_observer(temp.path());

    let note_path = temp.path().join("notes.md");
    let first_content = "# Meeting Notes\n\nAction items pending.";
    fs::write(&note_path, first_content).expect("write markdown file");

    let ingested = wait_for(Duration::from_secs(3), || {
        observer
            .status()
            .recent_ingests
            .iter()
            .any(|event| event.path.ends_with("notes.md"))
    });
    assert!(ingested, "markdown file failed to ingest within timeout");

    let hash_present = observer
        .status()
        .recent_ingests
        .iter()
        .any(|event| event.hash == hash(first_content));
    assert!(
        hash_present,
        "observer did not record expected markdown hash"
    );

    let engine_guard = engine.lock().expect("engine poisoned");
    assert_eq!(engine_guard.len(), 1);

    observer.shutdown().expect("shutdown observer cleanly");
}

#[test]
fn observer_dedupes_identical_writes() {
    let temp = tempfile::tempdir().expect("tempdir");
    let (observer, _engine) = start_observer(temp.path());

    let story_path = temp.path().join("story.txt");
    let content = "Once upon a time";
    fs::write(&story_path, content).expect("write initial content");

    let ingested = wait_for(Duration::from_secs(3), || {
        observer
            .status()
            .recent_ingests
            .iter()
            .any(|event| event.path.ends_with("story.txt"))
    });
    assert!(ingested, "initial ingest missing");

    let initial_snapshot = observer.status();
    assert_eq!(initial_snapshot.recent_ingests.len(), 1);

    fs::write(&story_path, content).expect("rewrite identical content");
    thread::sleep(Duration::from_millis(400));

    let after_snapshot = observer.status();
    assert_eq!(
        after_snapshot.recent_ingests.len(),
        initial_snapshot.recent_ingests.len(),
        "duplicate content should not produce additional ingests"
    );

    observer.shutdown().expect("shutdown observer cleanly");
}

#[test]
fn observer_ingests_distinct_updates() {
    let temp = tempfile::tempdir().expect("tempdir");
    let (observer, _engine) = start_observer(temp.path());

    let updates_path = temp.path().join("updates.md");
    let versions = [
        ("v1", "Release notes v1"),
        ("v2", "Release notes v2"),
        ("v3", "Release notes v3"),
    ];

    for (label, text) in versions.iter() {
        fs::write(&updates_path, text).expect("write update");
        let expected_hash = hash(text);
        let observed = wait_for(Duration::from_secs(3), || {
            observer
                .status()
                .recent_ingests
                .iter()
                .any(|event| event.hash == expected_hash)
        });
        assert!(
            observed,
            "observer failed to ingest {} within timeout",
            label
        );
        // Allow time between writes to respect throttle window.
        thread::sleep(Duration::from_millis(250));
    }

    observer.shutdown().expect("shutdown observer cleanly");
}
