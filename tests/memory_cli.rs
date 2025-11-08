use hippocamp::memory::{EngineSnapshot, MemoryRecord};
use std::path::PathBuf;
use std::process::Command;
use tempfile::tempdir;

fn cli_bin() -> PathBuf {
    PathBuf::from(env!("CARGO_BIN_EXE_memory_cli"))
}

#[test]
fn snapshot_and_rollback_cycle() {
    let dir = tempdir().expect("tempdir");
    let store_path = dir.path().join("memory_store.json");
    let snapshot_path = dir.path().join("snapshots").join("initial.json");

    let original = EngineSnapshot {
        next_id: 2,
        records: vec![
            MemoryRecord {
                id: "mem-1".into(),
                text: "First".into(),
                embedding: vec![0.1, 0.2],
                metadata: Default::default(),
            },
            MemoryRecord {
                id: "mem-2".into(),
                text: "Second".into(),
                embedding: vec![0.3, 0.4],
                metadata: Default::default(),
            },
        ],
    };
    original.save(&store_path).expect("save store");

    let mut snapshot_cmd = Command::new(cli_bin());
    snapshot_cmd
        .arg("snapshot")
        .arg(&snapshot_path)
        .arg("--store")
        .arg(&store_path);
    let snapshot_output = snapshot_cmd.output().expect("run snapshot");
    assert!(
        snapshot_output.status.success(),
        "snapshot stdout: {}\nstderr: {}",
        String::from_utf8_lossy(&snapshot_output.stdout),
        String::from_utf8_lossy(&snapshot_output.stderr)
    );
    assert!(snapshot_path.exists(), "snapshot should be written");

    // Overwrite store with different data
    let mutated = EngineSnapshot {
        next_id: 1,
        records: vec![MemoryRecord {
            id: "mem-1".into(),
            text: "Mutated".into(),
            embedding: vec![0.0, 0.0],
            metadata: Default::default(),
        }],
    };
    mutated.save(&store_path).expect("save mutated store");

    let backup_path = dir.path().join("backup.json");
    let mut rollback_cmd = Command::new(cli_bin());
    rollback_cmd
        .arg("rollback")
        .arg(&snapshot_path)
        .arg("--store")
        .arg(&store_path)
        .arg("--backup")
        .arg(&backup_path);
    let rollback_output = rollback_cmd.output().expect("run rollback");
    assert!(
        rollback_output.status.success(),
        "rollback stdout: {}\nstderr: {}",
        String::from_utf8_lossy(&rollback_output.stdout),
        String::from_utf8_lossy(&rollback_output.stderr)
    );

    let restored = EngineSnapshot::load(&store_path).expect("load restored store");
    assert_eq!(
        restored, original,
        "store should match snapshot after rollback"
    );
    assert!(backup_path.exists(), "backup should exist after rollback");
}
