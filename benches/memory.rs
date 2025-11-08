use criterion::{black_box, criterion_group, criterion_main, Criterion};
use hippocamp::memory::{Engine, Metadata};

fn bench_ingest(c: &mut Criterion) {
    c.bench_function("engine_remember", |b| {
        b.iter(|| {
            let mut engine = Engine::default();
            engine.remember(black_box("Observe filesystem changes"), Metadata::default());
        });
    });
}

fn bench_recall(c: &mut Criterion) {
    c.bench_function("engine_recall", |b| {
        b.iter(|| {
            let mut engine = Engine::default();
            for sample in [
                "Bridge augmentations",
                "Vector store refresh",
                "Workspace watcher",
                "Ingestion pipeline",
            ] {
                engine.remember(sample, Metadata::default());
            }
            engine.recall(black_box("watcher"), 3)
        });
    });
}

criterion_group!(memory, bench_ingest, bench_recall);
criterion_main!(memory);
