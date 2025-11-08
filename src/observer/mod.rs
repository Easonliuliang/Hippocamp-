mod adapters;
mod service;

pub use adapters::{DocumentKind, NormalizedDocument};
pub use service::{
    IngestEvent, ObserverConfig, ObserverHandle, ObserverStatus, ObserverStatusSnapshot,
};
