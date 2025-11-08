use crate::memory::snapshot::EngineSnapshot;
use crate::memory::store::{InMemoryStorage, Storage};
use crate::memory::types::{MemoryId, MemoryRecord, Metadata, ResultItem};
use crate::memory::vectorize::{cosine_similarity, SimpleVectorizer, Vectorizer};
use std::cmp::Ordering;

pub struct Engine<S = InMemoryStorage, V = SimpleVectorizer> {
    storage: S,
    vectorizer: V,
    next_id: u64,
}

impl Engine<InMemoryStorage, SimpleVectorizer> {
    pub fn new() -> Self {
        Self::with_components(InMemoryStorage::default(), SimpleVectorizer::default())
    }
}

impl<S, V> Engine<S, V>
where
    S: Storage,
    V: Vectorizer,
{
    pub fn with_components(storage: S, vectorizer: V) -> Self {
        Self {
            storage,
            vectorizer,
            next_id: 0,
        }
    }

    pub fn remember(&mut self, text: &str, metadata: Metadata) -> MemoryId {
        self.next_id += 1;
        let id = format!("mem-{}", self.next_id);
        let embedding = self.vectorizer.vectorize(text);

        let record = MemoryRecord {
            id: id.clone(),
            text: text.to_string(),
            embedding,
            metadata,
        };

        self.storage.insert(record);
        id
    }

    pub fn recall(&self, query: &str, k: usize) -> Vec<ResultItem> {
        if k == 0 || self.storage.is_empty() || query.trim().is_empty() {
            return Vec::new();
        }

        let embedding = self.vectorizer.vectorize(query);
        let has_signal = embedding.iter().any(|value| *value != 0.0);
        if embedding.is_empty() || !has_signal {
            return Vec::new();
        }

        let mut scored: Vec<ResultItem> = self
            .storage
            .iter()
            .filter_map(|record| {
                let score = cosine_similarity(&embedding, &record.embedding);
                if score <= 0.0 {
                    return None;
                }

                Some(ResultItem {
                    id: record.id.clone(),
                    text: record.text.clone(),
                    metadata: record.metadata.clone(),
                    score,
                })
            })
            .collect();

        scored.sort_by(|a, b| {
            b.score
                .partial_cmp(&a.score)
                .unwrap_or(Ordering::Equal)
                .then_with(|| a.id.cmp(&b.id))
        });

        scored.truncate(k);
        scored
    }

    pub fn len(&self) -> usize {
        self.storage.len()
    }

    pub fn is_empty(&self) -> bool {
        self.storage.is_empty()
    }
}

impl<V> Engine<InMemoryStorage, V>
where
    V: Vectorizer,
{
    pub fn snapshot(&self) -> EngineSnapshot {
        EngineSnapshot {
            next_id: self.next_id,
            records: self.storage.snapshot(),
        }
    }

    pub fn restore_snapshot(&mut self, snapshot: EngineSnapshot) {
        self.storage.restore(snapshot.records);
        self.next_id = snapshot.next_id;
    }
}

impl Default for Engine<InMemoryStorage, SimpleVectorizer> {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn metadata(pair: (&str, &str)) -> Metadata {
        Metadata::from([(pair.0.to_string(), pair.1.to_string())])
    }

    #[test]
    fn test_remember_assigns_incremental_ids() {
        let mut engine = Engine::default();
        let first = engine.remember("First memory", Metadata::default());
        let second = engine.remember("Second memory", Metadata::default());

        assert_eq!(first, "mem-1");
        assert_eq!(second, "mem-2");
        assert_eq!(engine.len(), 2);
    }

    #[test]
    fn test_recall_returns_top_k_results() {
        let mut engine = Engine::default();
        engine.remember("Rust memory engine", Metadata::default());
        engine.remember("Python data pipeline", Metadata::default());
        engine.remember("Rust async actors", Metadata::default());

        let results = engine.recall("Rust", 2);
        assert_eq!(results.len(), 2);
        assert!(results.iter().all(|item| item.text.contains("Rust")));
        assert!(results[0].score >= results[1].score);
    }

    #[test]
    fn test_recall_handles_zero_k() {
        let mut engine = Engine::default();
        engine.remember("Anything", Metadata::default());
        let results = engine.recall("Anything", 0);
        assert!(results.is_empty());
    }

    #[test]
    fn test_recall_returns_empty_for_unknown_query() {
        let mut engine = Engine::default();
        engine.remember("Sparse embeddings", Metadata::default());
        let results = engine.recall("completely unrelated", 3);
        assert!(results.is_empty());
    }

    #[test]
    fn test_remember_stores_metadata() {
        let mut engine = Engine::default();
        engine.remember("Tagged memory", metadata(("source", "unit-test")));

        let results = engine.recall("Tagged", 1);
        assert_eq!(
            results[0].metadata.get("source"),
            Some(&"unit-test".to_string())
        );
    }

    #[test]
    fn test_snapshot_and_restore_roundtrip() {
        let mut engine = Engine::default();
        engine.remember("Snapshot me", Metadata::default());
        engine.remember("Another memory", Metadata::default());
        assert_eq!(engine.len(), 2);

        let snapshot = engine.snapshot();
        let mut empty_engine = Engine::default();
        assert_eq!(empty_engine.len(), 0);

        empty_engine.restore_snapshot(snapshot);
        assert_eq!(empty_engine.len(), 2);
        let restored = empty_engine.recall("Snapshot", 1);
        assert_eq!(restored[0].text, "Snapshot me");
    }
}
