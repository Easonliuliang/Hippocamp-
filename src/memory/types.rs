use serde::{Deserialize, Serialize};
use std::collections::HashMap;

pub type MemoryId = String;
pub type Vector = Vec<f32>;
pub type Metadata = HashMap<String, String>;

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
pub struct MemoryRecord {
    pub id: MemoryId,
    pub text: String,
    pub embedding: Vector,
    #[serde(default)]
    pub metadata: Metadata,
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
pub struct ResultItem {
    pub id: MemoryId,
    pub text: String,
    pub score: f32,
    #[serde(default)]
    pub metadata: Metadata,
}
