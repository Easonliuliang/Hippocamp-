import { useI18n } from "../../i18n";

export function LocaleToggle() {
  const { locale, availableLocales, setLocale, t } = useI18n();

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <label
        htmlFor="locale-select"
        style={{ fontWeight: 600, color: "#1f2937", fontSize: "0.9rem" }}
      >
        {t("app.localeToggle")}
      </label>
      <select
        id="locale-select"
        value={locale}
        onChange={(event) => setLocale(event.target.value as typeof locale)}
        style={{
          borderRadius: "8px",
          border: "1px solid #d0d7de",
          padding: "0.5rem 0.75rem",
          background: "#fff",
          fontSize: "0.9rem",
          color: "#111"
        }}
      >
        {availableLocales.map((code) => (
          <option key={code} value={code}>
            {code.toUpperCase()}
          </option>
        ))}
      </select>
    </div>
  );
}
