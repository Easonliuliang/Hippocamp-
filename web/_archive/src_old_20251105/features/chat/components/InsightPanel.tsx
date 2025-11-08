import { X } from "lucide-react";
import { useId, useRef } from "react";
import type { FilterState } from "../../memory-browser/types";
import { FilterIcon, ObserverIcon, LayersIcon } from "../../../components/icons/figma";
import type { ObserverStatus } from "../../../hooks/useObserver";
import type { BackupStatus } from "../../../hooks/useBackups";
import { cn } from "../../../utils/cn";
import { useFocusTrap } from "../../../hooks/useFocusTrap";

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
          ? "hidden h-full w-[22rem] flex-col border-l border-surface-stroke/60 bg-bg-glass/80 backdrop-blur-3xl xl:flex"
          : "flex h-full w-[min(22rem,90vw)] flex-col border border-surface-stroke bg-bg-glass/95 shadow-panel backdrop-blur-3xl",
        className
      )}
      role={variant === "overlay" ? "dialog" : "complementary"}
      aria-modal={variant === "overlay" ? "true" : undefined}
      aria-labelledby={variant === "overlay" ? titleId : undefined}
      aria-describedby={variant === "overlay" ? descriptionId : undefined}
      tabIndex={variant === "overlay" ? -1 : undefined}
    >
      <div className="flex items-center justify-between px-5 pt-6">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-text-muted/70">Control</p>
          <h2 id={titleId} className="mt-2 font-display text-lg text-text-primary">
            洞察面板
          </h2>
        </div>
        {variant === "overlay" ? (
          <button
            type="button"
            aria-label="关闭洞察抽屉"
            onClick={onClose}
            ref={closeButtonRef}
            className="rounded-full border border-surface-stroke/60 bg-surface-card/80 p-2 text-text-primary transition hover:border-brand-primary/60 hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-soft"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
      <p id={descriptionId} className="px-5 pt-2 text-xs text-text-muted">
        调整筛选条件与同步状态，快速定位需要关注的记忆。
      </p>

      <div className="flex-1 overflow-y-auto px-5 py-6">
        <StatusStack
          observerStatus={observerStatus}
          observerLoading={observerLoading}
          backupStatus={backupStatus}
          backupLoading={backupLoading}
          errorMessages={errorMessages}
        />
        <FilterCard
          filters={filters}
          onChange={onChange}
          onReset={onReset}
          sourceOptions={sourceOptions}
          kindOptions={kindOptions}
          topK={topK}
          onTopKChange={onTopKChange}
        />
      </div>
    </aside>
  );
}

function StatusStack({
  observerStatus,
  observerLoading,
  backupStatus,
  backupLoading,
  errorMessages
}: Pick<
  InsightPanelProps,
  "observerStatus" | "observerLoading" | "backupStatus" | "backupLoading" | "errorMessages"
>) {
  return (
    <div className="space-y-4">
      <div
        className="rounded-3xl border border-surface-stroke/70 bg-surface-card/80 p-4 shadow-panel"
        role="status"
        aria-live="polite"
        aria-busy={observerLoading}
      >
        <div className="flex items-center gap-2">
          <ObserverIcon className="h-4 w-4 text-brand-primary" />
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-text-muted/70">Observer</p>
            <h3 className="text-lg font-semibold text-text-primary">文件观察</h3>
          </div>
        </div>
        {observerLoading ? (
          <p className="mt-4 text-sm text-text-muted">加载中…</p>
        ) : observerStatus ? (
          <ul className="mt-4 space-y-3 text-xs text-text-secondary">
            <li className="flex items-center justify-between">
              <span>状态</span>
              <span className="rounded-full border border-brand-soft px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-brand-primary">
                {observerStatus.active ? "运行中" : "已暂停"}
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span>监控路径</span>
              <span>{observerStatus.watching.length}</span>
            </li>
            <li className="flex items-center justify-between">
              <span>待处理文件</span>
              <span>{observerStatus.pendingPaths}</span>
            </li>
          </ul>
        ) : (
          <p className="mt-4 text-sm text-text-muted">尚未取得观察者状态。</p>
        )}
      </div>

      <div
        className="rounded-3xl border border-surface-stroke/70 bg-surface-card/80 p-4 shadow-panel"
        role="status"
        aria-live="polite"
        aria-busy={backupLoading}
      >
        <div className="flex items-center gap-2">
          <LayersIcon className="h-4 w-4 text-brand-primary" />
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-text-muted/70">Backups</p>
            <h3 className="text-lg font-semibold text-text-primary">自动备份</h3>
          </div>
        </div>
        {backupLoading ? (
          <p className="mt-4 text-sm text-text-muted">加载中…</p>
        ) : backupStatus ? (
          <ul className="mt-4 space-y-3 text-xs text-text-secondary">
            <li className="flex items-center justify-between">
              <span>目录</span>
              <span className="truncate text-right">{backupStatus.directory}</span>
            </li>
            <li className="flex items-center justify-between">
              <span>间隔</span>
              <span>{Math.round(backupStatus.interval_secs / 60)} 分钟</span>
            </li>
            <li className="flex items-center justify-between">
              <span>保留</span>
              <span>{backupStatus.retain} 份</span>
            </li>
          </ul>
        ) : (
          <p className="mt-4 text-sm text-text-muted">尚未开启备份。</p>
        )}
        {errorMessages.length > 0 ? (
          <div className="mt-4 rounded-2xl border border-brand-magenta/30 bg-brand-magenta/10 px-4 py-3 text-xs text-brand-magenta">
            {errorMessages.map((error, index) => (
              <p key={index} className="mt-1 first:mt-0">
                {error}
              </p>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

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
  const handleUpdate = <Key extends keyof FilterState>(key: Key, value: FilterState[Key]) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="mt-6 rounded-3xl border border-surface-stroke/70 bg-surface-card/80 p-5 shadow-panel">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FilterIcon className="h-4 w-4 text-brand-primary" />
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-text-muted/70">Filters</p>
            <h3 className="mt-2 text-lg font-semibold text-text-primary">结果筛选</h3>
          </div>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-brand-primary transition hover:text-brand-strong"
        >
          重置
        </button>
      </div>
      <div className="mt-4 space-y-4 text-xs text-text-secondary">
        <label className="flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-[0.24em] text-text-muted/80">来源</span>
          <select
            value={filters.source}
            onChange={(event) => handleUpdate("source", event.target.value)}
            className="rounded-2xl border border-surface-stroke bg-bg-soft px-3 py-2 text-sm text-text-primary outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-soft"
          >
            <option value="">不限</option>
            {sourceOptions.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-[0.24em] text-text-muted/80">类型</span>
          <select
            value={filters.kind}
            onChange={(event) => handleUpdate("kind", event.target.value)}
            className="rounded-2xl border border-surface-stroke bg-bg-soft px-3 py-2 text-sm text-text-primary outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-soft"
          >
            <option value="">不限</option>
            {kindOptions.map((kind) => (
              <option key={kind} value={kind}>
                {kind}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-[0.24em] text-text-muted/80">
            最低得分
          </span>
          <input
            type="number"
            step={0.01}
            min={0}
            max={1}
            value={filters.minScore}
            onChange={(event) => handleUpdate("minScore", Number(event.target.value))}
            className="rounded-2xl border border-surface-stroke bg-bg-soft px-3 py-2 text-sm text-text-primary outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-soft"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-[0.24em] text-text-muted/80">关键字</span>
          <input
            type="text"
            value={filters.text}
            onChange={(event) => handleUpdate("text", event.target.value)}
            placeholder="在内容或 metadata 中搜索"
            className="rounded-2xl border border-surface-stroke bg-bg-soft px-3 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-soft"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-[0.24em] text-text-muted/80">
            召回数量 (Top-K)
          </span>
          <input
            type="range"
            min={1}
            max={20}
            value={topK}
            onChange={(event) => onTopKChange(Number(event.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-surface-stroke accent-brand-primary"
          />
          <span className="text-right text-xs text-text-muted">当前：{topK}</span>
        </label>
      </div>
    </div>
  );
}
