use async_trait::async_trait;
use axum::body::Body;
use axum::http::{Request, StatusCode, Uri};
use hippocamp::memory::{Engine, Metadata};
use hippocamp::proxy::{
    router, ModelConfig, ProxyConfig, ProxyState, SharedEngine, UpstreamClient,
};
use secrecy::SecretString;
use serde_json::{json, Value};
use std::sync::Arc;
use tokio::sync::Mutex;
use tower::util::ServiceExt;

fn sample_engine() -> SharedEngine {
    let mut engine = Engine::new();
    engine.remember(
        "Use snapshots to rollback a bad memory ingestion safely",
        Metadata::from([("source".into(), "playbook".into())]),
    );
    Arc::new(tokio::sync::RwLock::new(engine))
}

#[derive(Clone)]
struct RecordingUpstream {
    captured: Arc<Mutex<Vec<Value>>>,
    response: Value,
}

impl RecordingUpstream {
    fn build(response: Value) -> (Arc<dyn UpstreamClient>, Arc<Mutex<Vec<Value>>>) {
        let captured = Arc::new(Mutex::new(Vec::new()));
        let upstream = Arc::new(Self {
            captured: Arc::clone(&captured),
            response,
        });
        let trait_obj: Arc<dyn UpstreamClient> = upstream;
        (trait_obj, captured)
    }
}

#[async_trait]
impl UpstreamClient for RecordingUpstream {
    async fn send(
        &self,
        _model: &ModelConfig,
        payload: Value,
    ) -> Result<Value, hippocamp::proxy::ProxyError> {
        let mut guard = self.captured.lock().await;
        guard.push(payload);
        Ok(self.response.clone())
    }
}

#[tokio::test]
async fn e2e_injected_context_reaches_upstream() {
    let (upstream, captured) = RecordingUpstream::build(json!({
        "choices": [{
            "message": {
                "role": "assistant",
                "content": "ack"
            }
        }]
    }));
    let engine = sample_engine();
    let mut models = std::collections::HashMap::new();
    models.insert(
        "rag-enabled".to_string(),
        ModelConfig {
            upstream_url: "mock://rag".into(),
            api_key: SecretString::new("test-key".into()),
            context_limit: 3,
            rate_limit_per_minute: 10,
        },
    );
    let state = ProxyState::with_upstream(engine, ProxyConfig::new(models), upstream);
    let app = router(state);

    let request = Request::builder()
        .method("POST")
        .uri(Uri::from_static("/v1/chat"))
        .header("content-type", "application/json")
        .body(Body::from(
            serde_json::to_vec(&json!({
                "model": "rag-enabled",
                "messages": [{
                    "role": "user",
                    "content": "How can I undo a bad memory ingestion?"
                }]
            }))
            .unwrap(),
        ))
        .unwrap();

    let response = app.oneshot(request).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);

    let observed = captured.lock().await;
    assert_eq!(observed.len(), 1);
    let first = observed[0]["messages"].as_array().expect("messages array");
    assert_eq!(first[0]["role"], "system");
    let context = first[0]["content"].as_str().expect("context as str");
    assert!(
        context.contains("rollback a bad memory ingestion"),
        "expected snapshot hint in context, got {}",
        context
    );
}
