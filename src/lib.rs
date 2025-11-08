pub mod bridge;
pub mod ingest;
pub mod memory;
pub mod observer;
pub mod proxy;
pub mod store;

/// High-level helper that ingests a memory record and immediately attempts a recall.
pub fn remember_and_recall(
    store: &mut store::MemoryStore,
    content: &str,
    query: &str,
) -> Option<store::MemoryRecord> {
    ingest::ingest_text(store, content);
    store.recall(query)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_remember_and_recall_roundtrip() {
        let mut store = store::MemoryStore::default();
        let query = "workspace watcher";
        remember_and_recall(&mut store, "Implement workspace watcher", query);

        let recalled = store.recall(query);
        assert!(recalled.is_some());
        assert_eq!(recalled.unwrap().content, "Implement workspace watcher");
    }
}
