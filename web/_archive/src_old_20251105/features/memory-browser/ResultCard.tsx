import { ResultWithTrace } from "./types";
import { useI18n } from "../../i18n";

const ingestPalette: Record<string, string> = {
  markdown: "#1d4ed8",
  plain_text: "#047857",
  code: "#7c3aed"
};

interface ResultCardProps {
  result: ResultWithTrace;
}

function formatMetadata(metadata: Record<string, string>) {
  const entries = Object.entries(metadata);
  if (entries.length === 0) {
    return null;
  }
  return entries;
}

function formatTimestamp(ms: number) {
  if (!ms) {
    return "—";
  }
  try {
    return new Date(ms).toLocaleString();
  } catch {
    return "—";
  }
}

export function ResultCard({ result }: ResultCardProps) {
  const { t } = useI18n();
  const metadata = formatMetadata(result.metadata);
  const hasTrace = result.ingests.length > 0;

  return (
    <li style={cardStyle}>
      <div style={headerStyle}>
        <strong style={titleStyle}>{result.text}</strong>
        <span style={scoreStyle}>
          {t("results.score")}: {result.score.toFixed(3)}
        </span>
      </div>
      <p style={idStyle}>#{result.id}</p>

      <div style={metadataSectionStyle}>
        <h4 style={sectionTitleStyle}>{t("results.metadata")}</h4>
        {metadata ? (
          <ul style={metadataListStyle}>
            {metadata.map(([key, value]) => (
              <li key={key} style={metadataItemStyle}>
                <span style={metadataKeyStyle}>{key}</span>
                <span>{value}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p style={metadataEmptyStyle}>—</p>
        )}
      </div>

      <div style={traceSectionStyle}>
        <h4 style={sectionTitleStyle}>{t("results.sourceTrace")}</h4>
        {hasTrace ? (
          <ul style={traceListStyle}>
            {result.ingests.map((ingest) => (
              <li key={`${ingest.memoryId}-${ingest.hash}`} style={traceItemStyle}>
                <div style={traceHeaderStyle}>
                  <span
                    style={{
                      ...traceKindStyle,
                      color: ingestPalette[ingest.kind] ?? traceKindStyle.color
                    }}
                  >
                    {ingest.kind.replace("_", " ")}
                  </span>
                  <span style={traceTimestampStyle}>
                    {t("ingest.timestamp")}: {formatTimestamp(ingest.timestampMs)}
                  </span>
                </div>
                <div style={traceMetaRowStyle}>
                  <span style={traceMetaKeyStyle}>{t("ingest.path")}:</span>
                  <span style={traceMetaValueStyle}>{ingest.path}</span>
                </div>
                <div style={traceMetaRowStyle}>
                  <span style={traceMetaKeyStyle}>{t("ingest.hash")}:</span>
                  <span style={traceMetaValueStyle}>{ingest.hash}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p style={metadataEmptyStyle}>{t("results.sourceUnknown")}</p>
        )}
      </div>
    </li>
  );
}

const cardStyle: React.CSSProperties = {
  padding: "1rem 1.1rem",
  borderRadius: "12px",
  background: "#f8fafc",
  border: "1px solid rgba(15, 23, 42, 0.08)",
  display: "flex",
  flexDirection: "column",
  gap: "0.75rem"
};

const headerStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: "0.75rem"
};

const titleStyle: React.CSSProperties = {
  fontSize: "1rem",
  color: "#0f172a"
};

const scoreStyle: React.CSSProperties = {
  fontSize: "0.85rem",
  color: "#1d4ed8",
  fontWeight: 600
};

const idStyle: React.CSSProperties = {
  color: "#64748b",
  fontSize: "0.85rem",
  margin: 0
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: "0.95rem",
  fontWeight: 700,
  color: "#0f172a",
  margin: 0
};

const metadataSectionStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem"
};

const metadataListStyle: React.CSSProperties = {
  listStyle: "none",
  padding: 0,
  margin: 0,
  display: "flex",
  flexDirection: "column",
  gap: "0.35rem"
};

const metadataItemStyle: React.CSSProperties = {
  display: "flex",
  gap: "0.5rem",
  alignItems: "center",
  fontSize: "0.9rem"
};

const metadataKeyStyle: React.CSSProperties = {
  fontWeight: 600,
  color: "#1f2937",
  minWidth: "80px"
};

const metadataEmptyStyle: React.CSSProperties = {
  color: "#94a3b8",
  fontSize: "0.9rem"
};

const traceSectionStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem"
};

const traceListStyle: React.CSSProperties = {
  listStyle: "none",
  padding: 0,
  margin: 0,
  display: "flex",
  flexDirection: "column",
  gap: "0.65rem"
};

const traceItemStyle: React.CSSProperties = {
  borderRadius: "10px",
  border: "1px solid rgba(15, 23, 42, 0.08)",
  background: "#fff",
  padding: "0.75rem",
  display: "flex",
  flexDirection: "column",
  gap: "0.45rem"
};

const traceHeaderStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "0.5rem"
};

const traceKindStyle: React.CSSProperties = {
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  fontSize: "0.75rem",
  fontWeight: 700,
  color: "#7c3aed"
};

const traceTimestampStyle: React.CSSProperties = {
  fontSize: "0.85rem",
  color: "#475569"
};

const traceMetaRowStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "120px 1fr",
  gap: "0.5rem",
  fontSize: "0.85rem"
};

const traceMetaKeyStyle: React.CSSProperties = {
  fontWeight: 600,
  color: "#1f2937"
};

const traceMetaValueStyle: React.CSSProperties = {
  color: "#0f172a",
  overflowWrap: "anywhere"
};
