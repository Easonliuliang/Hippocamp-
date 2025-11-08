use crate::store::{MemoryRecord, MemoryStore};

/// Collect a small set of matching memories to annotate an outbound LLM prompt.
pub fn augment_prompt(
    prompt: &str,
    store: &MemoryStore,
    limit: usize,
) -> (String, Vec<MemoryRecord>) {
    let matches = store.search(prompt, limit);

    let mut augmented = String::from(prompt);
    if !matches.is_empty() {
        augmented.push_str("\n\n# Related memories\n");
        for memory in &matches {
            augmented.push_str("- ");
            augmented.push_str(&memory.content);
            augmented.push('\n');
        }
    }
    (augmented, matches)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_augment_prompt_appends_memories() {
        let mut store = MemoryStore::default();
        store.remember("Discuss vector store schema");
        store.remember("Implement bridge augmentation");

        let (augmented, memories) = augment_prompt("bridge", &store, 1);
        assert_eq!(memories.len(), 1);
        assert!(augmented.contains("# Related memories"));
    }
}
