import { FormEvent, useEffect, useMemo, useState } from "react";
import { useMemory } from "../../hooks/useMemory";
import { ObserverIngest, useObserver } from "../../hooks/useObserver";
import { useBackups } from "../../hooks/useBackups";
import { useI18n } from "../../i18n";
import { ResultCard } from "./ResultCard";
import { FiltersPanel } from "./FiltersPanel";
import { LocaleToggle } from "./LocaleToggle";
import { StatusBanner } from "./StatusBanner";
import { ObserverPanel } from "./ObserverPanel";
import { BackupsPanel } from "./BackupsPanel";
import { FilterState, ResultWithTrace } from "./types";

const DEFAULT_FILTERS: FilterState = {
  source: "",
  kind: "",
  minScore: 0,
  text: ""
};

export function MemoryBrowser() {
  const { t } = useI18n();
  const {
    remember,
    recall,
    clearResults,
    results,
    isLoading,
    status,
    topK
  } = useMemory();
  const {
    status: observerStatus,
    isLoading: isObserverLoading,
    isBusy: isObserverBusy,
    error: observerError,
    refresh: refreshObserver,
    pause: pauseObserver,
    resume: resumeObserver
  } = useObserver();
  const {
    status: backupStatus,
    isLoading: isBackupLoading,
    error: backupError,
    refresh: refreshBackups,
    trigger: triggerBackup,
    updateSchedule: updateBackupSchedule,
    exportMemories,
    importMemories
  } = useBackups();

  const [text, setText] = useState("");
  const [metadata, setMetadata] = useState("");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(topK);
  const [filters, setFilters] = useState<FilterState>({ ...DEFAULT_FILTERS });

  useEffect(() => {
    setLimit(topK);
  }, [topK]);

  const ingestsById = useMemo(() => {
    const map = new Map<string, ObserverIngest[]>();
    if (!observerStatus) {
      return map;
    }
    for (const ingest of observerStatus.recentIngests) {
      const bucket = map.get(ingest.memoryId);
      if (bucket) {
        bucket.push(ingest);
      } else {
        map.set(ingest.memoryId, [ingest]);
      }
    }
    return map;
  }, [observerStatus]);

  const resultsWithTrace = useMemo<ResultWithTrace[]>(() => {
    return results.map((result) => ({
      ...result,
      ingests: ingestsById.get(result.id) ?? []
    }));
  }, [results, ingestsById]);

  const sourceOptions = useMemo(() => {
    const values = new Set<string>();
    results.forEach((result) => {
      const source = result.metadata.source;
      if (source) {
        values.add(source);
      }
    });
    return Array.from(values).sort((a, b) => a.localeCompare(b));
  }, [results]);

  const kindOptions = useMemo(() => {
    if (!observerStatus) {
      return [];
    }
    const values = new Set<string>();
    observerStatus.recentIngests.forEach((ingest) => values.add(ingest.kind));
    return Array.from(values).sort((a, b) => a.localeCompare(b));
  }, [observerStatus]);

  const filteredResults = useMemo(() => {
    return resultsWithTrace.filter((result) => {
      const matchesSource =
        !filters.source || result.metadata.source === filters.source;
      const matchesKind =
        !filters.kind ||
        result.ingests.some((ingest) => ingest.kind === filters.kind);
      const matchesScore = result.score >= filters.minScore;
      const query = filters.text.trim().toLowerCase();
      const matchesText =
        query.length === 0 ||
        result.text.toLowerCase().includes(query) ||
        Object.values(result.metadata)
          .join(" ")
          .toLowerCase()
          .includes(query);
      return matchesSource && matchesKind && matchesScore && matchesText;
    });
  }, [resultsWithTrace, filters]);

  const handleRemember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await remember(text, metadata);
    setText("");
    setMetadata("");
  };

  const handleRecall = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await recall(query, limit);
  };

  const handleObserverToggle = async () => {
    if (!observerStatus) {
      return;
    }
    if (observerStatus.active) {
      await pauseObserver();
    } else {
      await resumeObserver();
    }
  };

  const handleResetFilters = () => {
    setFilters({ ...DEFAULT_FILTERS });
  };

  return (
    <div style={containerStyle}>
      <header style={headerStyle}>
        <div>
          <h1 style={titleStyle}>{t("app.title")}</h1>
          <p style={subtitleStyle}>{t("app.subtitle")}</p>
        </div>
        <LocaleToggle />
      </header>

      <section style={cardStyle}>
        <h2 style={sectionTitleStyle}>{t("remember.title")}</h2>
        <form onSubmit={handleRemember} style={formStyle}>
          <label style={labelStyle}>
            {t("remember.textLabel")}
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={t("remember.textPlaceholder")}
              rows={4}
              style={textareaStyle}
            />
          </label>
          <label style={labelStyle}>
            {t("remember.metadataLabel")}
            <input
              type="text"
              value={metadata}
              onChange={(event) => setMetadata(event.target.value)}
              placeholder={t("remember.metadataPlaceholder")}
              style={inputStyle}
            />
          </label>
          <div style={buttonRowStyle}>
            <button type="submit" style={primaryButtonStyle}>
              {t("remember.action")}
            </button>
          </div>
        </form>
        <StatusBanner status={status} />
      </section>

      <section style={cardStyle}>
        <h2 style={sectionTitleStyle}>{t("recall.title")}</h2>
        <form onSubmit={handleRecall} style={formStyle}>
          <label style={labelStyle}>
            {t("recall.queryLabel")}
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("recall.queryPlaceholder")}
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            {t("recall.topKLabel")}
            <input
              type="number"
              min={1}
              max={50}
              value={limit}
              onChange={(event) => setLimit(Number(event.target.value))}
              style={inputStyle}
            />
          </label>
          <div style={buttonRowStyle}>
            <button type="submit" style={primaryButtonStyle}>
              {t("recall.recall")}
            </button>
            <button
              type="button"
              style={secondaryButtonStyle}
              onClick={() => {
                setQuery("");
                clearResults();
              }}
            >
              {t("recall.clear")}
            </button>
          </div>
        </form>
      </section>

      <section style={cardStyle}>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <h2 style={sectionTitleStyle}>{t("results.title")}</h2>
            {isLoading && <p style={mutedStyle}>{t("results.loading")}</p>}
            {!isLoading && results.length === 0 && (
              <p style={mutedStyle}>{t("results.empty")}</p>
            )}
          </div>
          <FiltersPanel
            filters={filters}
            onChange={setFilters}
            sourceOptions={sourceOptions}
            kindOptions={kindOptions}
            onReset={handleResetFilters}
          />
        </div>

        {!isLoading && results.length > 0 && filteredResults.length === 0 && (
          <p style={mutedStyle}>{t("results.noMatch")}</p>
        )}

        <ul style={resultsListStyle}>
          {filteredResults.map((result) => (
            <ResultCard key={result.id} result={result} />
          ))}
        </ul>
      </section>

      <ObserverPanel
        status={observerStatus}
        isLoading={isObserverLoading}
        isBusy={isObserverBusy}
        error={observerError}
        onToggle={handleObserverToggle}
        onRefresh={refreshObserver}
      />

      <BackupsPanel
        status={backupStatus}
        isLoading={isBackupLoading}
        error={backupError}
        onRefresh={refreshBackups}
        onTrigger={triggerBackup}
        onUpdateSchedule={updateBackupSchedule}
        onExport={exportMemories}
        onImport={importMemories}
      />
    </div>
  );
}

const containerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "1.5rem",
  margin: "0 auto",
  maxWidth: "860px",
  padding: "2rem 1.5rem",
  fontFamily: "'Inter', system-ui, sans-serif",
  color: "#111",
  background: "#f3f4f6",
  minHeight: "100vh"
};

const headerStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  flexWrap: "wrap",
  gap: "1rem"
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: "1.75rem",
  color: "#0f172a"
};

const subtitleStyle: React.CSSProperties = {
  margin: "0.35rem 0 0",
  color: "#475569",
  fontSize: "1rem",
  maxWidth: "32rem",
  lineHeight: 1.4
};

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

const sectionTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: "1.25rem",
  color: "#0f172a"
};

const mutedStyle: React.CSSProperties = {
  color: "#64748b",
  fontSize: "0.95rem"
};

const formStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "1rem"
};

const labelStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem",
  fontWeight: 600,
  color: "#0f172a"
};

const textareaStyle: React.CSSProperties = {
  borderRadius: "8px",
  border: "1px solid #d0d7de",
  padding: "0.75rem",
  fontSize: "0.95rem",
  resize: "vertical"
};

const inputStyle: React.CSSProperties = {
  borderRadius: "8px",
  border: "1px solid #d0d7de",
  padding: "0.75rem",
  fontSize: "0.95rem"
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
  border: "1px solid rgba(15, 23, 42, 0.08)",
  padding: "0.75rem 1.25rem",
  background: "#f8fafc",
  color: "#0f172a",
  fontSize: "0.95rem",
  cursor: "pointer",
  alignSelf: "flex-start"
};

const resultsListStyle: React.CSSProperties = {
  listStyle: "none",
  display: "flex",
  flexDirection: "column",
  gap: "1rem",
  padding: 0,
  margin: 0
};
