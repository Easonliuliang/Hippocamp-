import { PanelLeftOpen, PanelRightOpen } from "lucide-react";
import { LogoMark } from "../../../components/icons/LogoMark";

interface ChatHeaderProps {
  title: string;
  subtitle: string;
  recallCount: number;
  isSyncing: boolean;
  updatedAt: number;
  onToggleSidebar?: () => void;
  onTogglePanel?: () => void;
}

export function ChatHeader({
  title,
  subtitle,
  recallCount,
  isSyncing,
  updatedAt,
  onToggleSidebar,
  onTogglePanel
}: ChatHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b border-surface-stroke/60 bg-bg-glass/80 px-6 py-4 backdrop-blur-3xl lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-4">
        <div className="rounded-full border border-surface-stroke/70 bg-surface-card/80 p-2 shadow-glowBlue">
          <LogoMark size={32} />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-text-muted/70">Hippocamp</p>
          <h1 className="mt-1 font-display text-2xl text-text-primary">{title}</h1>
          <p className="mt-2 line-clamp-2 text-sm text-text-muted">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 lg:hidden">
        <div className="flex items-center gap-2">
          {onToggleSidebar ? (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="rounded-full border border-surface-stroke/60 bg-surface-card/80 px-3 py-2 text-xs font-medium text-text-muted transition hover:text-text-primary"
              aria-label="打开记忆流"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          ) : null}
          {onTogglePanel ? (
            <button
              type="button"
              onClick={onTogglePanel}
              className="rounded-full border border-surface-stroke/60 bg-surface-card/80 px-3 py-2 text-xs font-medium text-text-muted transition hover:text-text-primary"
              aria-label="打开洞察面板"
            >
              <PanelRightOpen className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        <div className="flex items-center gap-2 rounded-full border border-brand-soft bg-brand-soft px-3 py-1 text-xs text-brand-primary">
          <span className={`h-2 w-2 rounded-full ${isSyncing ? "animate-pulse bg-brand-primary" : "bg-text-muted/60"}`} />
          {isSyncing ? "同步中…" : "空闲"}
        </div>
      </div>

      <div className="hidden items-center gap-3 lg:flex">
        <div className="rounded-full border border-surface-stroke bg-surface-card/80 px-4 py-2 text-xs uppercase tracking-[0.2em] text-text-muted">
          {recallCount} 次查询
        </div>
        <div className="flex items-center gap-2 rounded-full border border-brand-soft bg-brand-soft px-4 py-2 text-sm text-brand-primary">
          <span className={`h-2 w-2 rounded-full ${isSyncing ? "animate-pulse bg-brand-primary" : "bg-text-muted/60"}`} />
          {isSyncing ? "同步中…" : "空闲"}
        </div>
        <div className="rounded-full border border-surface-stroke/70 bg-surface-card/80 px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-text-muted">
          更新于 {formatTimestamp(updatedAt)}
        </div>
      </div>
    </header>
  );
}

function formatTimestamp(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}
