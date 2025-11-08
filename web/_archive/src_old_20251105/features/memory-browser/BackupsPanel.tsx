import { FormEvent, useEffect, useMemo, useState } from "react";
import { useI18n } from "../../i18n";
import {
  BackupSchedulePayload,
  BackupStatus,
  BackupSummary
} from "../../hooks/useBackups";

interface BackupsPanelProps {
  status: BackupStatus | null;
  isLoading: boolean;
  error: string | null;
  onRefresh: () => Promise<void> | void;
  onTrigger: () => Promise<BackupSummary>;
  onUpdateSchedule: (payload: BackupSchedulePayload) => Promise<BackupStatus>;
  onExport: (path: string) => Promise<string>;
  onImport: (path: string) => Promise<number>;
}

interface FeedbackState {
  kind: "success" | "error";
  message: string;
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

export function BackupsPanel({
  status,
  isLoading,
  error,
  onRefresh,
  onTrigger,
  onUpdateSchedule,
  onExport,
  onImport
}: BackupsPanelProps) {
  const { t } = useI18n();
  const [directory, setDirectory] = useState("");
  const [intervalMinutes, setIntervalMinutes] = useState(30);
  const [retain, setRetain] = useState(8);
  const [exportPath, setExportPath] = useState("");
  const [importPath, setImportPath] = useState("");
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  useEffect(() => {
    if (!status) {
      return;
    }
    setDirectory(status.directory);
    setIntervalMinutes(Math.max(1, Math.round(status.interval_secs / 60)));
    setRetain(status.retain);
  }, [status]);

  const lastBackup = useMemo(() => status?.last_backup ?? null, [status]);

  const handleSchedule = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    try {
      setBusyAction("schedule");
      await onUpdateSchedule({
        directory,
        intervalMinutes,
        retain
      });
      setFeedback({ kind: "success", message: t("backups.statusScheduleSuccess") });
    } catch {
      setFeedback({ kind: "error", message: t("backups.statusScheduleError") });
    } finally {
      setBusyAction(null);
    }
  };

  const handleTrigger = async () => {
    setFeedback(null);
    try {
      setBusyAction("trigger");
      const summary = await onTrigger();
      setFeedback({
        kind: "success",
        message: t("backups.statusTriggerSuccess", {
          path: summary.path,
          records: summary.record_count
        })
      });
    } catch {
      setFeedback({ kind: "error", message: t("backups.statusTriggerError") });
    } finally {
      setBusyAction(null);
    }
  };

  const handleExport = async () => {
    setFeedback(null);
    if (!exportPath.trim()) {
      setFeedback({ kind: "error", message: t("backups.statusExportMissing") });
      return;
    }
    try {
      setBusyAction("export");
      const saved = await onExport(exportPath.trim());
      setFeedback({
        kind: "success",
        message: t("backups.statusExportSuccess", { path: saved })
      });
      setExportPath(saved);
    } catch {
      setFeedback({ kind: "error", message: t("backups.statusExportError") });
    } finally {
      setBusyAction(null);
    }
  };

  const handleImport = async () => {
    setFeedback(null);
    if (!importPath.trim()) {
      setFeedback({ kind: "error", message: t("backups.statusImportMissing") });
      return;
    }
    try {
      setBusyAction("import");
      const count = await onImport(importPath.trim());
      setFeedback({
        kind: "success",
        message: t("backups.statusImportSuccess", { count })
      });
    } catch {
      setFeedback({ kind: "error", message: t("backups.statusImportError") });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <section style={cardStyle}>
      <div style={headerStyle}>
        <div>
          <h2 style={sectionTitleStyle}>{t("backups.title")}</h2>
          <p style={mutedStyle}>{t("backups.description")}</p>
        </div>
        <div style={buttonRowStyle}>
          <button
            type="button"
            style={secondaryButtonStyle}
            disabled={busyAction === "trigger"}
            onClick={() => {
              void handleTrigger();
            }}
          >
            {busyAction === "trigger" ? t("backups.triggering") : t("backups.trigger")}
          </button>
          <button
            type="button"
            style={ghostButtonStyle}
            disabled={busyAction === "refresh"}
            onClick={() => {
              setBusyAction("refresh");
              Promise.resolve(onRefresh()).finally(() => setBusyAction(null));
            }}
          >
            {t("backups.refresh")}
          </button>
        </div>
      </div>

      {feedback && (
        <div
          style={{
            ...feedbackStyle,
            borderColor: feedback.kind === "success" ? "#bbf7d0" : "#fecaca",
            background: feedback.kind === "success" ? "#dcfce7" : "#fee2e2",
            color: feedback.kind === "success" ? "#166534" : "#b91c1c"
          }}
        >
          {feedback.message}
        </div>
      )}

      {error && (
        <div style={{ ...feedbackStyle, background: "#fee2e2", borderColor: "#fecaca", color: "#b91c1c" }}>
          {error}
        </div>
      )}

      <div style={statusGridStyle}>
        <div>
          <span style={labelCapsStyle}>{t("backups.directory")}</span>
          <p style={valueStyle}>{status?.directory ?? "—"}</p>
        </div>
        <div>
          <span style={labelCapsStyle}>{t("backups.interval")}</span>
          <p style={valueStyle}>{isLoading ? "—" : `${intervalMinutes} min`}</p>
        </div>
        <div>
          <span style={labelCapsStyle}>{t("backups.retain")}</span>
          <p style={valueStyle}>{status?.retain ?? "—"}</p>
        </div>
        <div>
          <span style={labelCapsStyle}>{t("backups.lastBackup")}</span>
          {lastBackup ? (
            <p style={valueStyle}>
              {formatTimestamp(lastBackup.timestamp_ms)} · {t("backups.records", {
                count: lastBackup.record_count
              })}
              <br />
              <span style={{ color: "#475569", fontSize: "0.85rem" }}>{lastBackup.path}</span>
            </p>
          ) : (
            <p style={valueStyle}>{t("backups.never")}</p>
          )}
        </div>
        {status?.last_error && (
          <div>
            <span style={labelCapsStyle}>{t("backups.lastError")}</span>
            <p style={{ ...valueStyle, color: "#b91c1c" }}>{status.last_error}</p>
          </div>
        )}
      </div>

      <form onSubmit={handleSchedule} style={formStyle}>
        <h3 style={subTitleStyle}>{t("backups.scheduleTitle")}</h3>
        <p style={mutedStyle}>{t("backups.scheduleHint")}</p>
        <div style={controlGridStyle}>
          <label style={labelStyle}>
            {t("backups.directory")}
            <input
              type="text"
              value={directory}
              onChange={(event) => setDirectory(event.target.value)}
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            {t("backups.interval")}
            <input
              type="number"
              min={1}
              value={intervalMinutes}
              onChange={(event) => setIntervalMinutes(Number(event.target.value))}
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            {t("backups.retain")}
            <input
              type="number"
              min={1}
              value={retain}
              onChange={(event) => setRetain(Number(event.target.value))}
              style={inputStyle}
            />
          </label>
        </div>
        <button
          type="submit"
          style={primaryButtonStyle}
          disabled={busyAction === "schedule"}
        >
          {busyAction === "schedule" ? t("backups.saving") : t("backups.scheduleAction")}
        </button>
      </form>

      <div style={importExportGridStyle}>
        <div style={utilityCardStyle}>
          <h3 style={subTitleStyle}>{t("backups.exportTitle")}</h3>
          <label style={labelStyle}>
            {t("backups.exportLabel")}
            <input
              type="text"
              value={exportPath}
              onChange={(event) => setExportPath(event.target.value)}
              placeholder={t("backups.exportPlaceholder")}
              style={inputStyle}
            />
          </label>
          <button
            type="button"
            style={secondaryButtonStyle}
            disabled={busyAction === "export"}
            onClick={() => {
              void handleExport();
            }}
          >
            {busyAction === "export" ? t("backups.exporting") : t("backups.exportAction")}
          </button>
        </div>
        <div style={utilityCardStyle}>
          <h3 style={subTitleStyle}>{t("backups.importTitle")}</h3>
          <label style={labelStyle}>
            {t("backups.importLabel")}
            <input
              type="text"
              value={importPath}
              onChange={(event) => setImportPath(event.target.value)}
              placeholder={t("backups.importPlaceholder")}
              style={inputStyle}
            />
          </label>
          <button
            type="button"
            style={secondaryButtonStyle}
            disabled={busyAction === "import"}
            onClick={() => {
              void handleImport();
            }}
          >
            {busyAction === "import" ? t("backups.importing") : t("backups.importAction")}
          </button>
        </div>
      </div>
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
  gap: "1.25rem"
};

const headerStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: "1rem"
};

const sectionTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: "1.25rem",
  color: "#0f172a"
};

const subTitleStyle: React.CSSProperties = {
  margin: "0 0 0.25rem",
  fontSize: "1rem",
  color: "#0f172a"
};

const mutedStyle: React.CSSProperties = {
  color: "#64748b",
  fontSize: "0.9rem"
};

const buttonRowStyle: React.CSSProperties = {
  display: "flex",
  gap: "0.75rem"
};

const primaryButtonStyle: React.CSSProperties = {
  borderRadius: "8px",
  border: "none",
  padding: "0.75rem 1.25rem",
  background: "#1f2937",
  color: "#fff",
  fontSize: "0.95rem",
  cursor: "pointer",
  alignSelf: "flex-start"
};

const secondaryButtonStyle: React.CSSProperties = {
  borderRadius: "8px",
  border: "none",
  padding: "0.75rem 1.25rem",
  background: "#334155",
  color: "#fff",
  fontSize: "0.95rem",
  cursor: "pointer",
  alignSelf: "flex-start"
};

const ghostButtonStyle: React.CSSProperties = {
  borderRadius: "8px",
  border: "1px solid rgba(15, 23, 42, 0.1)",
  padding: "0.75rem 1.25rem",
  background: "#fff",
  color: "#0f172a",
  fontSize: "0.95rem",
  cursor: "pointer",
  alignSelf: "flex-start"
};

const feedbackStyle: React.CSSProperties = {
  borderRadius: "8px",
  borderWidth: 1,
  borderStyle: "solid",
  padding: "0.75rem 1rem",
  fontWeight: 600
};

const statusGridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "1rem"
};

const labelCapsStyle: React.CSSProperties = {
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  fontSize: "0.75rem",
  color: "#64748b"
};

const valueStyle: React.CSSProperties = {
  margin: "0.35rem 0 0",
  fontSize: "0.95rem",
  color: "#0f172a",
  wordBreak: "break-word"
};

const formStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "1rem",
  borderTop: "1px solid rgba(15, 23, 42, 0.08)",
  paddingTop: "1rem"
};

const controlGridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "0.75rem"
};

const labelStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem",
  fontWeight: 600,
  color: "#0f172a"
};

const inputStyle: React.CSSProperties = {
  borderRadius: "8px",
  border: "1px solid #d0d7de",
  padding: "0.75rem",
  fontSize: "0.95rem"
};

const importExportGridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "1rem"
};

const utilityCardStyle: React.CSSProperties = {
  borderRadius: "10px",
  border: "1px solid rgba(15, 23, 42, 0.08)",
  background: "#f8fafc",
  padding: "1rem",
  display: "flex",
  flexDirection: "column",
  gap: "0.85rem"
};
