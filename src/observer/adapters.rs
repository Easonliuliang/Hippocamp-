use serde::Serialize;
use std::path::{Path, PathBuf};

/// Classification of a supported document type.
#[derive(Clone, Debug, Serialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum DocumentKind {
    Markdown,
    PlainText,
    Code,
}

impl DocumentKind {
    pub fn as_str(&self) -> &'static str {
        match self {
            DocumentKind::Markdown => "markdown",
            DocumentKind::PlainText => "plain_text",
            DocumentKind::Code => "code",
        }
    }
}

/// In-memory representation of normalized content ready to ingest.
#[derive(Clone, Debug, Serialize)]
pub struct NormalizedDocument {
    pub path: PathBuf,
    pub kind: DocumentKind,
    pub text: String,
}

/// Attempt to normalize a path + raw contents into a document we can ingest.
pub fn normalize(path: &Path, raw: &str) -> Option<NormalizedDocument> {
    let kind = detect_kind(path)?;
    let trimmed = raw.trim();
    if trimmed.is_empty() {
        return None;
    }

    let body = match kind {
        DocumentKind::Markdown | DocumentKind::PlainText => trimmed.to_string(),
        DocumentKind::Code => normalize_code(trimmed),
    };

    let header = format!("[{}] {}", kind.as_str(), path.display());
    let text = format!("{}\n\n{}", header, body);

    Some(NormalizedDocument {
        path: path.to_path_buf(),
        kind,
        text,
    })
}

fn detect_kind(path: &Path) -> Option<DocumentKind> {
    let ext = path.extension()?.to_string_lossy().to_ascii_lowercase();
    match ext.as_str() {
        "md" | "markdown" | "mdown" => Some(DocumentKind::Markdown),
        "txt" | "text" => Some(DocumentKind::PlainText),
        "rs" | "ts" | "tsx" | "js" | "jsx" | "py" | "go" | "java" | "kt" | "c" | "cpp" | "h"
        | "hpp" | "cs" | "swift" | "rb" | "php" | "sh" | "zsh" | "fish" | "pl" => {
            Some(DocumentKind::Code)
        }
        _ => None,
    }
}

fn normalize_code(raw: &str) -> String {
    raw.lines()
        .map(|line| line.trim_end())
        .collect::<Vec<_>>()
        .join("\n")
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::path::PathBuf;

    fn path(name: &str) -> PathBuf {
        PathBuf::from(name)
    }

    #[test]
    fn test_detect_kind_markdown() {
        assert_eq!(detect_kind(&path("notes.md")), Some(DocumentKind::Markdown));
    }

    #[test]
    fn test_detect_kind_text() {
        assert_eq!(
            detect_kind(&path("notes.txt")),
            Some(DocumentKind::PlainText)
        );
    }

    #[test]
    fn test_detect_kind_code() {
        assert_eq!(detect_kind(&path("main.rs")), Some(DocumentKind::Code));
    }

    #[test]
    fn test_normalize_skips_empty() {
        assert!(normalize(&path("notes.txt"), "   ").is_none());
    }

    #[test]
    fn test_normalize_code_preserves_lines() {
        let normalized =
            normalize(&path("main.rs"), "fn main() {\n    println!(\"hi\");\n}\n").unwrap();
        assert_eq!(normalized.kind, DocumentKind::Code);
        assert_eq!(
            normalized.text,
            "[code] main.rs\n\nfn main() {\n    println!(\"hi\");\n}"
        );
    }
}
