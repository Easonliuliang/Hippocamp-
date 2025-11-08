import { ObserverStatus } from "../../hooks/useObserver";
import { useI18n } from "../../i18n";

interface ObserverPanelProps {
  status: ObserverStatus | null;
  isLoading: boolean;
  isBusy: boolean;
  error: string | null;
  onToggle: () => Promise<void>;
  onRefresh: () => Promise<void>;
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

export function ObserverPanel({
  status,
  isLoading,
  isBusy,
  error,
  onToggle,
  onRefresh
}: ObserverPanelProps) {
  const { t } = useI18n();

  return (
    <section style={cardStyle}>
      <div style={headerStyle}>
        <h2 style={titleStyle}>{t("observer.title")}</h2>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            type="button"
            style={primaryButtonStyle}
            onClick={() => {
              void onToggle();
            }}
            disabled={!status || isBusy}
          >
            {status?.active ? t("observer.pause") : t("observer.resume")}
          </button>
          <button
            type="button"
            style={secondaryButtonStyle}
            onClick={() => {
              void onRefresh();
            }}
            disabled={isBusy}
          >
            {t("observer.refresh")}
          </button>
        </div>
      </div>

      {error && <p style={errorStyle}>{error}</p>}
      {isLoading && <p>{t("observer.loading")}</p>}

      {status && (
        <>
          <div style={statusGridStyle}>
            <div>
              <strong>{t("observer.stateActive")}:</strong>{" "}
              <span
                style={{
                  color: status.active ? "#16a34a" : "#b91c1c",
                  fontWeight: 700
                }}
              >
                {status.active ? t("observer.stateActive") : t("observer.statePaused")}
              </span>
            </div>
            <div>
              <strong>{t("observer.watching")}:</strong>{" "}
              {status.watching.length > 0 ? status.watching.join(", ") : "—"}
            </div>
            <div>
              <strong>{t("observer.pending")}:</strong> {status.pendingPaths}
            </div>
            <div>
              <strong>{t("observer.lastPoll")}:</strong>{" "}
              {formatTimestamp(status.fetchedAt)}
            </div>
          </div>

          <div>
            <h3 style={recentTitleStyle}>{t("observer.recent")}</h3>
            {status.recentIngests.length === 0 ? (
              <p style={mutedStyle}>{t("observer.none")}</p>
            ) : (
              <ul style={ingestListStyle}>
                {status.recentIngests.slice(0, 8).map((ingest) => (
                  <li key={`${ingest.memoryId}-${ingest.hash}`} style={ingestItemStyle}>
                    <div style={ingestHeaderStyle}>
                      <span style={ingestKindStyle(ingest.kind)}>
                        {ingest.kind.replace("_", " ")}
                      </span>
                      <span style={ingestTimestampStyle}>
                        {formatTimestamp(ingest.timestampMs)}
                      </span>
                    </div>
                    <div style={{ fontWeight: 600 }}>{ingest.path}</div>
                    <div style={mutedStyle}>#{ingest.memoryId}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  );
}

const cardStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: "12px",
  padding: "1.5rem",
  boxShadow: "0 8px 20px rgba(15, 23, 42, 0.08)",
  border: "1px solid rgba(15, 23, 42, 0.06)",
  display: "flex",
  flexDirection: "column",
  gap: "1rem"
};

const headerStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: "1rem"
};

const titleStyle: React.CSSProperties = {
  margin: 0
};

const primaryButtonStyle: React.CSSProperties = {
  borderRadius: "8px",
  border: "none",
  padding: "0.65rem 1rem",
  background: "#1f2937",
  color: "#fff",
  fontSize: "0.95rem",
  cursor: "pointer"
};

const secondaryButtonStyle: React.CSSProperties = {
  borderRadius: "8px",
  border: "none",
  padding: "0.65rem 1rem",
  background: "#334155",
  color: "#fff",
  fontSize: "0.95rem",
  cursor: "pointer"
};

const errorStyle: React.CSSProperties = {
  background: "#fee2e2",
  border: "1px solid #fecaca",
  color: "#991b1b",
  padding: "0.75rem 1rem",
  borderRadius: "8px",
  fontWeight: 600
};

const statusGridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "0.75rem"
};

const recentTitleStyle: React.CSSProperties = {
  margin: "1rem 0 0.5rem"
};

const mutedStyle: React.CSSProperties = {
  color: "#475569",
  fontSize: "0.9rem"
};

const ingestListStyle: React.CSSProperties = {
  listStyle: "none",
  padding: 0,
  margin: 0,
  display: "flex",
  flexDirection: "column",
  gap: "0.75rem"
};

const ingestItemStyle: React.CSSProperties = {
  padding: "0.75rem 1rem",
  borderRadius: "10px",
  background: "#f1f5f9",
  border: "1px solid rgba(15, 23, 42, 0.08)",
  display: "flex",
  flexDirection: "column",
  gap: "0.35rem"
};

const ingestHeaderStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};

const ingestTimestampStyle: React.CSSProperties = {
  fontSize: "0.85rem",
  color: "#475569"
};

const ingestKindStyle = (kind: string): React.CSSProperties => {
  const palette: Record<string, string> = {
    markdown: "#1d4ed8",
    plain_text: "#047857",
    code: "#7c3aed"
  };
  return {
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    fontSize: "0.75rem",
    fontWeight: 700,
    color: palette[kind] ?? "#0f172a"
  };
};
