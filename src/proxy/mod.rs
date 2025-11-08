use async_trait::async_trait;
use axum::extract::State;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use axum::routing::post;
use axum::{Json, Router};
use secrecy::{ExposeSecret, SecretString};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use std::collections::{HashMap, VecDeque};
use std::fmt;
use std::sync::Arc;
use std::time::{Duration, Instant};
use thiserror::Error;
use tokio::sync::{Mutex, RwLock};
use tracing::{instrument, warn};

use crate::memory::types::ResultItem;
use crate::memory::{Engine, InMemoryStorage, Metadata, SimpleVectorizer};

const DEFAULT_CONTEXT_HEADING: &str = "## Retrieved Memory Context";
const DEFAULT_CONTEXT_FOOTER: &str = "Only use the context above when it is directly relevant.";

/// Shared engine type used by the proxy.
pub type SharedEngine = Arc<RwLock<Engine<InMemoryStorage, SimpleVectorizer>>>;

#[derive(Clone)]
pub struct ProxyConfig {
    models: HashMap<String, ModelConfig>,
    context_heading: String,
    context_footer: String,
}

#[derive(Clone)]
pub struct ModelConfig {
    pub upstream_url: String,
    pub api_key: SecretString,
    pub context_limit: usize,
    pub rate_limit_per_minute: u32,
}

impl fmt::Debug for ModelConfig {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("ModelConfig")
            .field("upstream_url", &self.upstream_url)
            .field("context_limit", &self.context_limit)
            .field("rate_limit_per_minute", &self.rate_limit_per_minute)
            .finish()
    }
}

impl ProxyConfig {
    pub fn new(models: HashMap<String, ModelConfig>) -> Self {
        Self {
            models,
            context_heading: DEFAULT_CONTEXT_HEADING.to_string(),
            context_footer: DEFAULT_CONTEXT_FOOTER.to_string(),
        }
    }

    pub fn with_context_labels(
        models: HashMap<String, ModelConfig>,
        heading: impl Into<String>,
        footer: impl Into<String>,
    ) -> Self {
        Self {
            models,
            context_heading: heading.into(),
            context_footer: footer.into(),
        }
    }

    fn model(&self, name: &str) -> Option<&ModelConfig> {
        self.models.get(name)
    }
}

pub fn router(state: ProxyState) -> Router {
    Router::new()
        .route("/v1/chat", post(chat))
        .with_state(Arc::new(state))
}

#[derive(Debug, Deserialize, Serialize, Clone)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    #[serde(default)]
    pub name: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    #[serde(default)]
    pub metadata: Option<Metadata>,
}

#[derive(Debug, Deserialize, Default)]
pub struct RecallConfig {
    #[serde(default)]
    pub query: Option<String>,
    #[serde(default)]
    pub top_k: Option<usize>,
}

#[derive(Debug, Deserialize)]
pub struct ChatRequest {
    pub model: String,
    #[serde(default)]
    pub messages: Vec<ChatMessage>,
    #[serde(default)]
    pub recall: RecallConfig,
    #[serde(flatten)]
    pub extra: HashMap<String, Value>,
}

#[derive(Debug, Serialize)]
struct ErrorResponse {
    error: ErrorPayload,
}

#[derive(Debug, Serialize)]
struct ErrorPayload {
    message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    r#type: Option<String>,
}

#[derive(Error, Debug)]
pub enum ProxyError {
    #[error("model {0} is not configured")]
    UnknownModel(String),
    #[error("rate limit exceeded for model {0}")]
    RateLimited(String),
    #[error("upstream error: {0}")]
    Upstream(String),
    #[error("invalid request: {0}")]
    Invalid(String),
}

impl IntoResponse for ProxyError {
    fn into_response(self) -> Response {
        let (status, message, ty) = match &self {
            ProxyError::UnknownModel(model) => (
                StatusCode::BAD_REQUEST,
                format!("model {} is not available", model),
                Some("unknown_model".to_string()),
            ),
            ProxyError::RateLimited(model) => (
                StatusCode::TOO_MANY_REQUESTS,
                format!("rate limit exceeded for {}", model),
                Some("rate_limited".to_string()),
            ),
            ProxyError::Upstream(msg) => (
                StatusCode::BAD_GATEWAY,
                msg.clone(),
                Some("upstream_error".to_string()),
            ),
            ProxyError::Invalid(msg) => (
                StatusCode::BAD_REQUEST,
                msg.clone(),
                Some("invalid_request".to_string()),
            ),
        };

        let body = Json(ErrorResponse {
            error: ErrorPayload {
                message,
                r#type: ty,
            },
        });

        (status, body).into_response()
    }
}

#[async_trait]
pub trait UpstreamClient: Send + Sync {
    async fn send(&self, model: &ModelConfig, payload: Value) -> Result<Value, ProxyError>;
}

struct ReqwestUpstream {
    client: reqwest::Client,
}

impl ReqwestUpstream {
    fn new() -> Self {
        let client = reqwest::Client::builder()
            .no_proxy()
            .timeout(Duration::from_secs(30))
            .build()
            .expect("failed to build reqwest client");
        Self { client }
    }
}

#[async_trait]
impl UpstreamClient for ReqwestUpstream {
    async fn send(&self, model: &ModelConfig, payload: Value) -> Result<Value, ProxyError> {
        let response = self
            .client
            .post(&model.upstream_url)
            .bearer_auth(model.api_key.expose_secret())
            .json(&payload)
            .send()
            .await
            .map_err(|err| ProxyError::Upstream(err.to_string()))?;

        let status = response.status();
        let body = response
            .json::<Value>()
            .await
            .map_err(|err| ProxyError::Upstream(err.to_string()))?;

        if !status.is_success() {
            warn!(
                status = status.as_u16(),
                "upstream returned non-success status"
            );
            return Err(ProxyError::Upstream(format!(
                "upstream returned status {}",
                status
            )));
        }

        Ok(body)
    }
}

#[derive(Clone)]
pub struct ProxyState {
    pub engine: SharedEngine,
    pub config: Arc<ProxyConfig>,
    rate_limiter: Arc<RateLimiter>,
    upstream: Arc<dyn UpstreamClient>,
}

impl ProxyState {
    pub fn new(engine: SharedEngine, config: ProxyConfig) -> Self {
        Self::with_upstream(engine, config, Arc::new(ReqwestUpstream::new()))
    }

    pub fn with_upstream(
        engine: SharedEngine,
        config: ProxyConfig,
        upstream: Arc<dyn UpstreamClient>,
    ) -> Self {
        Self {
            engine,
            config: Arc::new(config),
            rate_limiter: Arc::new(RateLimiter::new()),
            upstream,
        }
    }
}

#[instrument(skip(state, payload), fields(model = %payload.model))]
async fn chat(
    State(state): State<Arc<ProxyState>>,
    Json(payload): Json<ChatRequest>,
) -> Result<Json<Value>, ProxyError> {
    let model_config = state
        .config
        .model(&payload.model)
        .ok_or_else(|| ProxyError::UnknownModel(payload.model.clone()))?;

    state
        .rate_limiter
        .check(&payload.model, model_config.rate_limit_per_minute)
        .await
        .map_err(|_| ProxyError::RateLimited(payload.model.clone()))?;

    if payload.messages.is_empty() {
        return Err(ProxyError::Invalid("messages cannot be empty".to_string()));
    }

    let recall_query = payload.recall.query.clone().or_else(|| {
        payload.messages.iter().rev().find_map(|msg| {
            if msg.role == "user" {
                Some(msg.content.clone())
            } else {
                None
            }
        })
    });

    let recall_results = if let Some(query) = recall_query {
        retrieve_context(
            &state.engine,
            &query,
            payload
                .recall
                .top_k
                .unwrap_or(model_config.context_limit.max(1)),
        )
        .await
    } else {
        Vec::new()
    };

    let augmented_messages = inject_context_messages(
        &payload.messages,
        &state.config.context_heading,
        &state.config.context_footer,
        &recall_results,
    );

    let mut upstream_payload = Map::new();
    upstream_payload.insert("model".into(), Value::String(payload.model.clone()));
    upstream_payload.insert(
        "messages".into(),
        serde_json::to_value(augmented_messages)
            .map_err(|err| ProxyError::Invalid(format!("unable to serialize messages: {}", err)))?,
    );

    for (key, value) in payload.extra {
        upstream_payload.entry(key).or_insert(value);
    }

    let response_body = state
        .upstream
        .send(model_config, Value::Object(upstream_payload))
        .await?;

    Ok(Json(response_body))
}

fn inject_context_messages(
    original: &[ChatMessage],
    heading: &str,
    footer: &str,
    matches: &[ResultItem],
) -> Vec<ChatMessage> {
    if matches.is_empty() {
        return original.to_vec();
    }

    let mut augmented = Vec::with_capacity(original.len() + 1);
    let mut context_body = String::new();

    context_body.push_str(heading);
    context_body.push('\n');
    for (idx, item) in matches.iter().enumerate() {
        let metadata = if item.metadata.is_empty() {
            String::new()
        } else {
            let mut pairs: Vec<String> = item
                .metadata
                .iter()
                .map(|(k, v)| format!("{}={}", k, v))
                .collect();
            pairs.sort();
            format!(" [{}]", pairs.join(", "))
        };
        context_body.push_str(&format!(
            "- ({:.2}) {}{}\n",
            item.score,
            item.text.trim(),
            metadata
        ));
        if idx + 1 < matches.len() {
            context_body.push('\n');
        }
    }
    context_body.push('\n');
    context_body.push_str(footer);

    augmented.push(ChatMessage {
        role: "system".to_string(),
        content: context_body,
        name: Some("hippocamp_context".to_string()),
        metadata: None,
    });

    augmented.extend_from_slice(original);
    augmented
}

async fn retrieve_context(engine: &SharedEngine, query: &str, limit: usize) -> Vec<ResultItem> {
    let query = query.trim();
    if query.is_empty() {
        return Vec::new();
    }

    let guard = engine.read().await;
    guard.recall(query, limit)
}

struct RateLimiter {
    windows: Mutex<HashMap<String, VecDeque<Instant>>>,
    window_size: Duration,
}

impl RateLimiter {
    fn new() -> Self {
        Self {
            windows: Mutex::new(HashMap::new()),
            window_size: Duration::from_secs(60),
        }
    }

    async fn check(&self, model: &str, configured_limit: u32) -> Result<(), ()> {
        if configured_limit == 0 {
            return Ok(());
        }

        let now = Instant::now();
        let mut windows = self.windows.lock().await;
        let queue = windows.entry(model.to_string()).or_default();

        while let Some(timestamp) = queue.front() {
            if now.duration_since(*timestamp) > self.window_size {
                queue.pop_front();
            } else {
                break;
            }
        }

        if queue.len() >= configured_limit as usize {
            return Err(());
        }

        queue.push_back(now);
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::body::Body;
    use axum::http::{Request, Uri};
    use http_body_util::BodyExt;
    use serde_json::{json, Value};
    use tokio::sync::Mutex;
    use tower::util::ServiceExt;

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
        async fn send(&self, _model: &ModelConfig, payload: Value) -> Result<Value, ProxyError> {
            let mut guard = self.captured.lock().await;
            guard.push(payload);
            Ok(self.response.clone())
        }
    }

    fn sample_engine_with_memory() -> SharedEngine {
        let mut engine = Engine::new();
        engine.remember(
            "AETHER OS manages sovereign AI workloads",
            Metadata::from([("source".into(), "kb".into())]),
        );
        engine.remember(
            "Hippocamp proxy injects retrieved context",
            Metadata::from([("source".into(), "kb".into())]),
        );
        Arc::new(RwLock::new(engine))
    }

    fn make_state_with_limit(upstream: Arc<dyn UpstreamClient>, rate_limit: u32) -> ProxyState {
        let engine = sample_engine_with_memory();
        let mut models = HashMap::new();
        models.insert(
            "mock-gpt".to_string(),
            ModelConfig {
                upstream_url: "mock://llm".into(),
                api_key: SecretString::new("test-key".into()),
                context_limit: 3,
                rate_limit_per_minute: rate_limit,
            },
        );
        ProxyState::with_upstream(engine, ProxyConfig::new(models), upstream)
    }

    fn make_state(upstream: Arc<dyn UpstreamClient>) -> ProxyState {
        make_state_with_limit(upstream, 5)
    }

    #[tokio::test]
    async fn test_proxy_injects_context_before_forwarding() {
        let (upstream, captured) = RecordingUpstream::build(json!({
            "id": "mock-response",
            "choices": [{
                "message": {
                    "role": "assistant",
                    "content": "Hello from upstream"
                }
            }]
        }));
        let state = make_state(upstream);
        let app = router(state);

        let request = Request::builder()
            .method("POST")
            .uri(Uri::from_static("/v1/chat"))
            .header("content-type", "application/json")
            .body(Body::from(
                serde_json::to_vec(&json!({
                    "model": "mock-gpt",
                    "messages": [{
                        "role": "user",
                        "content": "How does Hippocamp proxy work?"
                    }]
                }))
                .unwrap(),
            ))
            .unwrap();

        let response = app.clone().oneshot(request).await.unwrap();
        if response.status() != StatusCode::OK {
            let status = response.status();
            let body = response.into_body();
            let bytes = body.collect().await.unwrap().to_bytes();
            panic!(
                "unexpected status {} body {}",
                status,
                String::from_utf8_lossy(&bytes)
            );
        }

        let observed = captured.lock().await;
        assert_eq!(observed.len(), 1);
        let messages = observed[0]["messages"].as_array().expect("messages array");
        assert_eq!(messages[0]["role"], "system");
        let content = messages[0]["content"].as_str().expect("content as str");
        assert!(content.contains("Retrieved Memory Context"));
        assert!(content.contains("Hippocamp proxy injects retrieved context"));
    }

    #[tokio::test]
    async fn test_proxy_rate_limits_per_model() {
        let (upstream, captured) = RecordingUpstream::build(json!({
            "choices": [{
                "message": {
                    "role": "assistant",
                    "content": "ack"
                }
            }]
        }));
        let state = make_state_with_limit(upstream, 1);
        let app = router(state);

        let body = serde_json::to_vec(&json!({
            "model": "mock-gpt",
            "messages": [{
                "role": "user",
                "content": "Tell me about AETHER."
            }]
        }))
        .unwrap();

        let request = Request::builder()
            .method("POST")
            .uri(Uri::from_static("/v1/chat"))
            .header("content-type", "application/json")
            .body(Body::from(body.clone()))
            .unwrap();

        let first = app.clone().oneshot(request).await.unwrap();
        assert_eq!(first.status(), StatusCode::OK);

        let second_request = Request::builder()
            .method("POST")
            .uri(Uri::from_static("/v1/chat"))
            .header("content-type", "application/json")
            .body(Body::from(body))
            .unwrap();
        let second = app.oneshot(second_request).await.unwrap();
        assert_eq!(second.status(), StatusCode::TOO_MANY_REQUESTS);

        let observed = captured.lock().await;
        assert_eq!(observed.len(), 1, "only first request should hit upstream");
    }

    #[tokio::test]
    async fn test_unknown_model_returns_error() {
        let engine = sample_engine_with_memory();
        let (upstream, _) = RecordingUpstream::build(json!({"ok": true}));
        let state = ProxyState::with_upstream(engine, ProxyConfig::new(HashMap::new()), upstream);
        let app = router(state);

        let request = Request::builder()
            .method("POST")
            .uri(Uri::from_static("/v1/chat"))
            .header("content-type", "application/json")
            .body(Body::from(
                serde_json::to_vec(&json!({
                    "model": "missing",
                    "messages": [{
                        "role": "user",
                        "content": "Does this work?"
                    }]
                }))
                .unwrap(),
            ))
            .unwrap();

        let response = app.oneshot(request).await.unwrap();
        assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    }

    #[tokio::test]
    async fn test_rate_limiter_allows_unlimited_when_zero() {
        let limiter = RateLimiter::new();
        assert!(limiter.check("model", 0).await.is_ok());
    }

    #[tokio::test]
    async fn test_context_injection_skips_when_no_matches() {
        let messages = vec![ChatMessage {
            role: "user".into(),
            content: "Hello".into(),
            name: None,
            metadata: None,
        }];
        let injected = inject_context_messages(&messages, "heading", "footer", &[]);
        assert_eq!(injected.len(), 1);
        assert_eq!(injected[0].content, "Hello");
    }
}
