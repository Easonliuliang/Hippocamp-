use std::collections::HashMap;

/// Lightweight in-memory store for tracking memory records.
#[derive(Default)]
pub struct MemoryStore {
    records: HashMap<String, MemoryRecord>,
    next_id: u64,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct MemoryRecord {
    pub id: String,
    pub content: String,
}

impl MemoryStore {
    /// Insert a new memory record and return a copy of what was stored.
    pub fn remember(&mut self, content: impl Into<String>) -> MemoryRecord {
        let content = content.into();
        self.next_id += 1;
        let id = format!("mem-{}", self.next_id);
        let record = MemoryRecord {
            id: id.clone(),
            content,
        };
        self.records.insert(id.clone(), record.clone());
        record
    }

    /// Recall the first memory whose content loosely matches the query.
    pub fn recall(&self, query: &str) -> Option<MemoryRecord> {
        self.search(query, 1).into_iter().next()
    }

    /// Collect up to `limit` memories that roughly match the query.
    pub fn search(&self, query: &str, limit: usize) -> Vec<MemoryRecord> {
        let query = query.to_lowercase();
        self.records
            .values()
            .filter(|record| record.content.to_lowercase().contains(&query))
            .take(limit)
            .cloned()
            .collect()
    }

    pub fn len(&self) -> usize {
        self.records.len()
    }

    pub fn is_empty(&self) -> bool {
        self.records.is_empty()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_store_remember_assigns_ids() {
        let mut store = MemoryStore::default();
        let first = store.remember("Vector embeddings");
        let second = store.remember("Filesystem watcher");

        assert_eq!(first.id, "mem-1");
        assert_eq!(second.id, "mem-2");
        assert_eq!(store.len(), 2);
    }

    #[test]
    fn test_store_recall_matches_substring() {
        let mut store = MemoryStore::default();
        store.remember("Implement ingestion pipeline");
        store.remember("Bridge query augmentation");

        let hits = store.search("pipeline", 3);
        assert_eq!(hits.len(), 1);
        assert_eq!(hits[0].content, "Implement ingestion pipeline");
    }
}
