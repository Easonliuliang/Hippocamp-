import { useId, useMemo, useRef } from "react";
import { ChevronRight, X } from "lucide-react";
import type { FilterState } from "../../memory-browser/types";
import type { ObserverStatus } from "../../../hooks/useObserver";
import type { BackupStatus } from "../../../hooks/useBackups";
import type { RecallResultWithTrace } from "../types";
import { FilterIcon, ObserverIcon, LayersIcon } from "../../../components/icons/figma";
import { cn } from "../../../utils/cn";
import { useFocusTrap } from "../../../hooks/useFocusTrap";
import { LogoMark } from "../../../components/icons/LogoMark";

interface InsightPanelProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  sourceOptions: string[];
  kindOptions: string[];
  observerStatus: ObserverStatus | null;
  observerLoading: boolean;
  backupStatus: BackupStatus | null;
  backupLoading: boolean;
  errorMessages: string[];
  topK: number;
  onTopKChange: (value: number) => void;
  relatedItems: RecallResultWithTrace[];
  onSelectMemory: (id: string) => void;
  variant?: "desktop" | "overlay";
  onClose?: () => void;
  className?: string;
}

export function InsightPanel({
  filters,
  onChange,
  onReset,
  sourceOptions,
  kindOptions,
  observerStatus,
  observerLoading,
  backupStatus,
  backupLoading,
  errorMessages,
  topK,
  onTopKChange,
  relatedItems,
  onSelectMemory,
  variant = "desktop",
  onClose,
  className
}: InsightPanelProps) {
  const titleId = useId();
  const descriptionId = `${titleId}-description`;
  const containerRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useFocusTrap(containerRef, {
    active: variant === "overlay",
    initialFocusRef: closeButtonRef,
    onEscape: onClose,
    returnFocus: true
  });

  return (
    <aside
      ref={containerRef}
      className={cn(
        variant === "desktop"
          ? "hidden h-full w-[21rem] flex-col xl:flex"
          : "flex h-full w-[min(22rem,90vw)] flex-col",
        className
      )}
      role={variant === "overlay" ? "dialog" : "complementary"}
      aria-modal={variant === "overlay" ? "true" : undefined}
      aria-labelledby={variant === "overlay" ? titleId : undefined}
      aria-describedby={variant === "overlay" ? descriptionId : undefined}
      tabIndex={variant === "overlay" ? -1 : undefined}
    >
      <div className="glass-dark flex h-full flex-col overflow-hidden rounded-3xl border border-white/10">
        <header className="border-b border-white/10 px-5 pb-4 pt-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-brand-primary">
                <LogoMark size={18} />
                <p className="text-[11px] uppercase tracking-[0.3em]">Hippocamp</p>
              </div>
              <h2 id={titleId} className="mt-3 text-lg font-semibold text-text-primary">
                洞察面板
              </h2>
              <p id={descriptionId} className="mt-2 text-xs text-text-secondary">
                筛选记忆、查看观察器状态，并快速跳转到相关条目。
              </p>
            </div>
            {variant === "overlay" ? (
              <button
                type="button"
                aria-label="关闭洞察面板"
                onClick={onClose}
                ref={closeButtonRef}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-text-secondary transition hover:border-accent hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-5">
          <FilterCard
            filters={filters}
            onChange={onChange}
            onReset={onReset}
            sourceOptions={sourceOptions}
            kindOptions={kindOptions}
            topK={topK}
            onTopKChange={onTopKChange}
          />
          <StatusCard
            observerStatus={observerStatus}
            observerLoading={observerLoading}
            backupStatus={backupStatus}
            backupLoading={backupLoading}
            errorMessages={errorMessages}
          />
          <RelatedCard relatedItems={relatedItems} onSelectMemory={onSelectMemory} />
        </div>
      </div>
    </aside>
  );
}

const TIME_RANGE_OPTIONS = [
  { id: "all", label: "全部时间" },
  { id: "week", label: "最近一周" },
  { id: "month", label: "最近一月" }
] as const;

function FilterCard({
  filters,
  onChange,
  onReset,
  sourceOptions,
  kindOptions,
  topK,
  onTopKChange
}: Pick<
  InsightPanelProps,
  "filters" | "onChange" | "onReset" | "sourceOptions" | "kindOptions" | "topK" | "onTopKChange"
>) {
  return (
    <section className="rounded-2xl border border-[#1b2331] bg-[#0f141d] p-5 text-sm text-text-secondary">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-text-primary">
          <FilterIcon className="h-4 w-4 text-brand-primary" />
          <span className="text-sm font-semibold tracking-[0.18em]">筛选器</span>
        </div>
        <button
          type="button"
          className="rounded-full border border-brand-strong/50 bg-brand-primary/10 px-4 py-1.5 text-[10px] uppercase tracking-[0.28em] text-brand-primary transition hover:bg-brand-primary/16"
          onClick={onReset}
        >
          重置
        </button>
      </div>

      <div className="mt-4 space-y-4">
        <label className="flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-[0.24em] text-[#7b8a9f]">时间范围</span>
          <select
            value={filters.timeRange ?? "all"}
            onChange={(event) => onChange({ ...filters, timeRange: event.target.value })}
            className="rounded-xl border border-[#1f2a38] bg-[#0a0f16] px-3 py-2 text-sm text-text-secondary focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/40"
          >
            {TIME_RANGE_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div>
          <span className="text-[11px] uppercase tracking-[0.24em] text-[#7b8a9f]">标签</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {kindOptions.map((kind) => {
              const active = filters.kind === kind;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => onChange({ ...filters, kind: active ? "" : kind })}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition",
                    active
                      ? "border border-brand-primary/70 bg-brand-primary/10 text-brand-primary"
                      : "border border-[#1f2a38] bg-[#0d121b] text-text-muted hover:border-brand-primary/50 hover:text-text-primary"
                  )}
                >
                  {kind}
                </button>
              );
            })}
            {kindOptions.length === 0 ? (
              <span className="text-xs text-text-muted">暂无标签</span>
            ) : null}
          </div>
        </div>

        <div>
          <span className="text-[11px] uppercase tracking-[0.24em] text-[#7b8a9f]">来源</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {sourceOptions.map((source) => {
              const active = filters.source === source;
              return (
                <button
                  key={source}
                  type="button"
                  onClick={() => onChange({ ...filters, source: active ? "" : source })}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition",
                    active
                      ? "border border-brand-primary/70 bg-brand-primary/10 text-brand-primary"
                      : "border border-[#1f2a38] bg-[#0d121b] text-text-muted hover:border-brand-primary/50 hover:text-text-primary"
                  )}
                >
                  {source}
                </button>
              );
            })}
            {sourceOptions.length === 0 ? (
              <span className="text-xs text-text-muted">暂无来源</span>
            ) : null}
          </div>
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-[0.24em] text-[#7b8a9f]">
            召回数量 (Top-K)
          </span>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={1}
              max={20}
              value={topK}
              onChange={(event) => onTopKChange(Number(event.target.value))}
              className="magnetic-slider h-2 w-full cursor-pointer appearance-none rounded-full border border-[#1f2a38] bg-[#0a0f16]"
            />
            <span className="rounded-full border border-brand-primary/60 bg-[#0f1725] px-3.5 py-1 text-[11px] uppercase tracking-[0.26em] text-brand-primary">
              {topK}
            </span>
          </div>
        </label>
      </div>
    </section>
  );
}

function StatusCard({
  observerStatus,
  observerLoading,
  backupStatus,
  backupLoading,
  errorMessages
}: Pick<
  InsightPanelProps,
  "observerStatus" | "observerLoading" | "backupStatus" | "backupLoading" | "errorMessages"
>) {
  const observerSummary = useMemo(() => {
    if (!observerStatus) return "尚未取得观察器状态";
    return observerStatus.active ? "运行中" : "已暂停";
  }, [observerStatus]);

  return (
    <section className="space-y-4 rounded-2xl border border-[#1b2331] bg-[#0f141d] p-5 text-sm text-text-secondary">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ObserverIcon className="h-4 w-4 text-brand-primary" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-text-muted">Observer</p>
            <h3 className="text-sm font-semibold text-text-primary">观察器</h3>
          </div>
        </div>
        <ToggleDisplay active={observerStatus?.active ?? false} label="监视状态" />
      </div>
      {observerLoading ? (
        <p className="text-xs text-text-muted">加载中…</p>
      ) : observerStatus ? (
        <ul className="space-y-2 text-xs text-text-secondary">
          <li className="flex items-center justify-between rounded-xl border border-[#1f2a38] bg-[#0d121b] px-3 py-2">
            <span className="text-text-muted">监控目录</span>
            <span className="text-text-primary">{observerStatus.watching.length}</span>
          </li>
          <li className="flex items-center justify-between rounded-xl border border-[#1f2a38] bg-[#0d121b] px-3 py-2">
            <span className="text-text-muted">待处理文件</span>
            <span className="text-text-primary">{observerStatus.pendingPaths}</span>
          </li>
        </ul>
      ) : (
        <p className="text-xs text-text-muted">尚未取得观察器状态。</p>
      )}

      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <LayersIcon className="h-4 w-4 text-brand-primary" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-text-muted">Backups</p>
            <h3 className="text-sm font-semibold text-text-primary">备份</h3>
          </div>
        </div>
        <ToggleDisplay active={Boolean(backupStatus)} label="自动备份" />
      </div>
      {backupLoading ? (
        <p className="text-xs text-text-muted">加载中…</p>
      ) : backupStatus ? (
        <ul className="space-y-2 text-xs text-text-secondary">
          <li className="flex items-center justify-between rounded-xl border border-[#1f2a38] bg-[#0d121b] px-3 py-2">
            <span className="text-text-muted">目录</span>
            <span className="truncate text-right text-text-primary">{backupStatus.directory}</span>
          </li>
          <li className="flex items-center justify-between rounded-xl border border-[#1f2a38] bg-[#0d121b] px-3 py-2">
            <span className="text-text-muted">间隔</span>
            <span>{Math.round(backupStatus.interval_secs / 60) || 1} 分钟</span>
          </li>
          <li className="flex items-center justify-between rounded-xl border border-[#1f2a38] bg-[#0d121b] px-3 py-2">
            <span className="text-text-muted">保留</span>
            <span>{backupStatus.retain} 份</span>
          </li>
        </ul>
      ) : (
        <p className="text-xs text-text-muted">自动备份未启用。</p>
      )}

      {errorMessages.length > 0 ? (
        <div className="rounded-2xl border border-brand-magenta/60 bg-white/5 px-4 py-3 text-xs text-brand-magenta">
          {errorMessages.map((error, index) => (
            <p key={index} className="mt-1 first:mt-0">
              {error}
            </p>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function ToggleDisplay({ active, label }: { active: boolean; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-[10px] uppercase tracking-[0.24em] text-text-muted sm:inline">
        {label}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex h-7 w-14 items-center rounded-full border transition",
          active ? "border-brand-primary/70 bg-brand-primary/25" : "border-white/10 bg-white/5"
        )}
      >
        <span
          className={cn(
            "absolute left-1 h-5 w-5 rounded-full bg-white transition-all shadow-[0_6px_16px_rgba(0,0,0,0.35)]",
            active ? "translate-x-[1.8rem] bg-brand-primary" : "translate-x-0 bg-text-muted/70"
          )}
        />
        <span
          className={cn(
            "absolute right-2 text-[9px] font-semibold uppercase tracking-[0.26em]",
            active ? "text-brand-primary" : "text-text-muted/60"
          )}
        >
          {active ? "ON" : "OFF"}
        </span>
      </span>
    </div>
  );
}

function RelatedCard({
  relatedItems,
  onSelectMemory
}: {
  relatedItems: RecallResultWithTrace[];
  onSelectMemory: (id: string) => void;
}) {
  if (relatedItems.length === 0) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-foreground">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">相关记忆</span>
        <span className="text-[11px] uppercase tracking-[0.2em] text-text-muted">Top 4</span>
      </div>
      <ul className="mt-3 space-y-2">
        {relatedItems.slice(0, 4).map((item) => {
          const excerpt = item.metadata?.excerpt ?? "暂无摘要";
          return (
            <li key={item.id}>
              <button
                type="button"
              className="group flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-foreground transition hover:border-accent/40 hover:bg-accent/5"
                onClick={() => onSelectMemory(item.id)}
              >
                <div className="pr-3">
                  <p className="text-sm font-medium line-clamp-1">{item.text}</p>
                  <p className="mt-1 text-xs text-text-muted line-clamp-1">{excerpt}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-text-muted transition group-hover:text-brand-primary" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
