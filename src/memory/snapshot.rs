use crate::memory::types::MemoryRecord;
use serde::{Deserialize, Serialize};
use std::fs;
use std::io;
use std::path::Path;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct EngineSnapshot {
    pub next_id: u64,
    pub records: Vec<MemoryRecord>,
}

impl EngineSnapshot {
    pub fn save<P: AsRef<Path>>(&self, path: P) -> io::Result<()> {
        let serialized = serde_json::to_vec_pretty(self).map_err(io::Error::other)?;
        fs::write(path, serialized)
    }

    pub fn load<P: AsRef<Path>>(path: P) -> io::Result<Self> {
        let bytes = fs::read(path)?;
        serde_json::from_slice(&bytes).map_err(io::Error::other)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::memory::types::MemoryRecord;
    use std::env;

    #[test]
    fn test_snapshot_roundtrip_io() {
        let snapshot = EngineSnapshot {
            next_id: 42,
            records: vec![MemoryRecord {
                id: "mem-1".into(),
                text: "hello".into(),
                embedding: vec![0.1, 0.2],
                metadata: Default::default(),
            }],
        };

        let dir = env::temp_dir();
        let path = dir.join("snapshot_roundtrip.json");

        snapshot.save(&path).expect("save snapshot");
        let loaded = EngineSnapshot::load(&path).expect("load snapshot");

        assert_eq!(snapshot, loaded);

        let _ = fs::remove_file(path);
    }
}
