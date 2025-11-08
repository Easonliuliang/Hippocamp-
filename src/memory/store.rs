use crate::memory::types::{MemoryId, MemoryRecord};

pub trait Storage: Send + Sync {
    fn insert(&mut self, record: MemoryRecord);
    fn iter(&self) -> Box<dyn Iterator<Item = &MemoryRecord> + '_>;
    fn get(&self, id: &MemoryId) -> Option<&MemoryRecord>;
    fn len(&self) -> usize;

    fn is_empty(&self) -> bool {
        self.len() == 0
    }
}

#[derive(Default, Debug, Clone)]
pub struct InMemoryStorage {
    records: Vec<MemoryRecord>,
}

impl InMemoryStorage {
    pub fn new() -> Self {
        Self {
            records: Vec::new(),
        }
    }

    pub fn snapshot(&self) -> Vec<MemoryRecord> {
        self.records.clone()
    }

    pub fn restore(&mut self, records: Vec<MemoryRecord>) {
        self.records = records;
    }
}

impl Storage for InMemoryStorage {
    fn insert(&mut self, record: MemoryRecord) {
        if let Some(existing) = self
            .records
            .iter_mut()
            .find(|existing| existing.id == record.id)
        {
            *existing = record;
        } else {
            self.records.push(record);
        }
    }

    fn iter(&self) -> Box<dyn Iterator<Item = &MemoryRecord> + '_> {
        Box::new(self.records.iter())
    }

    fn get(&self, id: &MemoryId) -> Option<&MemoryRecord> {
        self.records.iter().find(|record| &record.id == id)
    }

    fn len(&self) -> usize {
        self.records.len()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::memory::types::Metadata;

    fn sample_record(id: &str, text: &str) -> MemoryRecord {
        MemoryRecord {
            id: id.to_string(),
            text: text.to_string(),
            embedding: vec![0.0, 1.0],
            metadata: Metadata::default(),
        }
    }

    #[test]
    fn test_in_memory_storage_insert_and_get() {
        let mut storage = InMemoryStorage::new();
        let record = sample_record("mem-1", "hello");

        storage.insert(record.clone());
        assert_eq!(storage.len(), 1);
        let fetched = storage.get(&"mem-1".to_string()).unwrap();
        assert_eq!(fetched.text, "hello");
    }

    #[test]
    fn test_in_memory_storage_overwrites_existing_id() {
        let mut storage = InMemoryStorage::new();
        storage.insert(sample_record("mem-1", "hello"));
        storage.insert(sample_record("mem-1", "world"));

        let fetched = storage.get(&"mem-1".to_string()).unwrap();
        assert_eq!(fetched.text, "world");
        assert_eq!(storage.len(), 1);
    }

    #[test]
    fn test_in_memory_storage_snapshot_and_restore() {
        let mut storage = InMemoryStorage::new();
        storage.insert(sample_record("mem-1", "hello"));
        storage.insert(sample_record("mem-2", "world"));

        let snapshot = storage.snapshot();
        assert_eq!(snapshot.len(), 2);

        storage.restore(Vec::new());
        assert_eq!(storage.len(), 0);

        storage.restore(snapshot);
        assert_eq!(storage.len(), 2);
        assert_eq!(storage.get(&"mem-2".to_string()).unwrap().text, "world");
    }
}
