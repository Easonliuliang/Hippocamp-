import { ChangeEvent } from "react";
import { useI18n } from "../../i18n";
import { FilterState } from "./types";

interface FiltersPanelProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  sourceOptions: string[];
  kindOptions: string[];
  onReset: () => void;
}

export function FiltersPanel({
  filters,
  onChange,
  sourceOptions,
  kindOptions,
  onReset
}: FiltersPanelProps) {
  const { t } = useI18n();

  const handleChange = <Key extends keyof FilterState>(
    key: Key,
    value: FilterState[Key]
  ) => {
    onChange({ ...filters, [key]: value });
  };

  const handleScoreChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = Number(event.target.value);
    if (Number.isNaN(value)) {
      return;
    }
    handleChange("minScore", value);
  };

  return (
    <div style={panelStyle}>
      <div style={panelHeaderStyle}>
        <div>
          <h3 style={panelTitleStyle}>{t("filters.title")}</h3>
          <p style={panelDescriptionStyle}>{t("filters.info")}</p>
        </div>
        <button type="button" style={resetButtonStyle} onClick={onReset}>
          {t("filters.reset")}
        </button>
      </div>

      <div style={controlGridStyle}>
        <label style={labelStyle}>
          <span style={labelTitleStyle}>{t("filters.sourceLabel")}</span>
          <select
            value={filters.source}
            onChange={(event) => handleChange("source", event.target.value)}
            style={selectStyle}
          >
            <option value="">{t("filters.sourceAny")}</option>
            {sourceOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>

        <label style={labelStyle}>
          <span style={labelTitleStyle}>{t("filters.kindLabel")}</span>
          <select
            value={filters.kind}
            onChange={(event) => handleChange("kind", event.target.value)}
            style={selectStyle}
          >
            <option value="">{t("filters.kindAny")}</option>
            {kindOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>

        <label style={labelStyle}>
          <span style={labelTitleStyle}>{t("filters.minScoreLabel")}</span>
          <input
            type="number"
            min={0}
            max={1}
            step={0.01}
            value={filters.minScore}
            onChange={handleScoreChange}
            style={inputStyle}
          />
        </label>

        <label style={labelStyle}>
          <span style={labelTitleStyle}>{t("filters.textLabel")}</span>
          <input
            type="text"
            value={filters.text}
            onChange={(event) => handleChange("text", event.target.value)}
            placeholder={t("filters.textPlaceholder")}
            style={inputStyle}
          />
        </label>
      </div>
    </div>
  );
}

const panelStyle: React.CSSProperties = {
  borderRadius: "12px",
  border: "1px solid rgba(15, 23, 42, 0.08)",
  background: "#f8fafc",
  padding: "1.25rem",
  display: "flex",
  flexDirection: "column",
  gap: "1rem"
};

const panelHeaderStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: "1rem",
  flexWrap: "wrap"
};

const panelTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: "1.1rem",
  color: "#0f172a"
};

const panelDescriptionStyle: React.CSSProperties = {
  margin: "0.25rem 0 0",
  color: "#475569",
  fontSize: "0.9rem"
};

const controlGridStyle: React.CSSProperties = {
  display: "grid",
  gap: "0.75rem",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))"
};

const labelStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "0.35rem",
  fontSize: "0.9rem",
  color: "#1f2937",
  fontWeight: 600
};

const labelTitleStyle: React.CSSProperties = {
  fontWeight: 600
};

const selectStyle: React.CSSProperties = {
  borderRadius: "8px",
  border: "1px solid #cbd5f5",
  padding: "0.65rem 0.75rem",
  background: "#fff",
  fontSize: "0.9rem",
  color: "#111"
};

const inputStyle: React.CSSProperties = {
  borderRadius: "8px",
  border: "1px solid #cbd5f5",
  padding: "0.65rem 0.75rem",
  fontSize: "0.9rem",
  color: "#111"
};

const resetButtonStyle: React.CSSProperties = {
  borderRadius: "8px",
  border: "1px solid rgba(15, 23, 42, 0.1)",
  background: "#fff",
  color: "#0f172a",
  padding: "0.5rem 0.9rem",
  fontSize: "0.9rem",
  cursor: "pointer"
};
