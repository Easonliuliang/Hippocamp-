use crate::store::{MemoryRecord, MemoryStore};

/// Ingest plain text content into the memory store.
pub fn ingest_text(store: &mut MemoryStore, content: &str) -> MemoryRecord {
    store.remember(content.trim())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_ingest_text_trims_input() {
        let mut store = MemoryStore::default();
        let record = ingest_text(&mut store, "  Hello memory  ");

        assert_eq!(record.content, "Hello memory");
        assert_eq!(store.len(), 1);
    }
}
