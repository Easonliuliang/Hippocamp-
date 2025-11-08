use crate::memory::types::Vector;
use std::collections::hash_map::DefaultHasher;
use std::hash::{Hash, Hasher};

const DEFAULT_DIMENSIONS: usize = 128;

pub trait Vectorizer: Send + Sync {
    fn vectorize(&self, text: &str) -> Vector;
}

#[derive(Debug, Clone)]
pub struct SimpleVectorizer {
    dimensions: usize,
}

impl Default for SimpleVectorizer {
    fn default() -> Self {
        Self {
            dimensions: DEFAULT_DIMENSIONS,
        }
    }
}

impl SimpleVectorizer {
    pub fn new(dimensions: usize) -> Self {
        Self { dimensions }
    }

    fn hash_token(&self, token: &str) -> usize {
        let mut hasher = DefaultHasher::new();
        token.to_lowercase().hash(&mut hasher);
        (hasher.finish() as usize) % self.dimensions.max(1)
    }
}

impl Vectorizer for SimpleVectorizer {
    fn vectorize(&self, text: &str) -> Vector {
        if self.dimensions == 0 {
            return Vec::new();
        }

        let mut vector = vec![0.0_f32; self.dimensions];
        let mut has_tokens = false;

        for token in tokenize(text) {
            let idx = self.hash_token(token);
            vector[idx] += 1.0;
            has_tokens = true;
        }

        if !has_tokens {
            return vector;
        }

        normalize(&mut vector);
        vector
    }
}

pub fn cosine_similarity(a: &[f32], b: &[f32]) -> f32 {
    if a.is_empty() || b.is_empty() || a.len() != b.len() {
        return 0.0;
    }

    let dot = a.iter().zip(b.iter()).map(|(x, y)| x * y).sum::<f32>();
    let norm_a = a.iter().map(|v| v * v).sum::<f32>().sqrt();
    let norm_b = b.iter().map(|v| v * v).sum::<f32>().sqrt();

    if norm_a == 0.0 || norm_b == 0.0 {
        0.0
    } else {
        (dot / (norm_a * norm_b)).clamp(-1.0, 1.0)
    }
}

fn tokenize(input: &str) -> impl Iterator<Item = &str> {
    input
        .split(|ch: char| !ch.is_alphanumeric())
        .filter(|token| !token.is_empty())
}

fn normalize(vector: &mut Vector) {
    let norm = vector.iter().map(|v| v * v).sum::<f32>().sqrt();
    if norm == 0.0 {
        return;
    }

    for value in vector.iter_mut() {
        *value /= norm;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_tokenize_splits_on_non_alphanumeric() {
        let tokens: Vec<_> = tokenize("Hello, world! Rust?").collect();
        assert_eq!(tokens, vec!["Hello", "world", "Rust"]);
    }

    #[test]
    fn test_vectorize_deterministic() {
        let vectorizer = SimpleVectorizer::default();
        let first = vectorizer.vectorize("Memory recall is powerful");
        let second = vectorizer.vectorize("Memory recall is powerful");
        assert_eq!(first, second);
    }

    #[test]
    fn test_vectorize_returns_zero_vector_for_empty_input() {
        let vectorizer = SimpleVectorizer::default();
        let vector = vectorizer.vectorize("");
        assert!(vector.iter().all(|value| *value == 0.0));
    }

    #[test]
    fn test_cosine_similarity_bounds() {
        let a = vec![1.0, 0.0];
        let b = vec![0.0, 1.0];
        assert!((cosine_similarity(&a, &b) - 0.0).abs() < f32::EPSILON);
    }

    #[test]
    fn test_cosine_similarity_identical_vectors() {
        let a = vec![1.0, 2.0, 3.0];
        assert!((cosine_similarity(&a, &a) - 1.0).abs() < 1e-6);
    }
}
