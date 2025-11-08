import { MemoryStatus } from "../../hooks/useMemory";
import { useI18n } from "../../i18n";

const palette: Record<MemoryStatus["kind"], { bg: string; border: string; color: string }> = {
  success: {
    bg: "#dcfce7",
    border: "#bbf7d0",
    color: "#166534"
  },
  info: {
    bg: "#e0f2fe",
    border: "#bae6fd",
    color: "#075985"
  },
  error: {
    bg: "#fee2e2",
    border: "#fecaca",
    color: "#b91c1c"
  }
};

interface StatusBannerProps {
  status: MemoryStatus | null;
}

export function StatusBanner({ status }: StatusBannerProps) {
  const { t } = useI18n();

  if (!status) {
    return null;
  }

  const theme = palette[status.kind];
  return (
    <div
      style={{
        marginTop: "0.5rem",
        borderRadius: "8px",
        padding: "0.75rem 1rem",
        border: `1px solid ${theme.border}`,
        background: theme.bg,
        color: theme.color,
        fontWeight: 600,
        textAlign: "center"
      }}
    >
      {t(`status.${status.code}`, status.context)}
    </div>
  );
}
