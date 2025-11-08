import { AnimatePresence, motion } from "framer-motion";
import { useMemo } from "react";
import type { RecallResultWithTrace } from "../types";
import { cn } from "../../../utils/cn";
import {
  RecallIcon,
  WriteMemoryIcon,
  DetailsIcon
} from "../../../components/icons/figma";

type WorkspaceMode = "recall" | "write" | "details";

export interface WorkspaceModeSwitcherProps {
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
}

const modes: Array<{ id: WorkspaceMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "recall", label: "召回", icon: RecallIcon },
  { id: "write", label: "写入", icon: WriteMemoryIcon },
  { id: "details", label: "详情", icon: DetailsIcon }
];

export function WorkspaceModeSwitcher({ mode, onModeChange }: WorkspaceModeSwitcherProps) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-surface-stroke/80 bg-bg-glass/80 p-1 backdrop-blur-3xl">
      {modes.map(({ id, label, icon: Icon }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onModeChange(id)}
            aria-pressed={active}
            className={cn(
              "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold uppercase tracking-[0.18em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-soft",
              active
                ? "border border-brand-primary/60 bg-brand-soft text-brand-primary shadow-glowBlue"
                : "text-text-muted hover:text-text-primary"
            )}
          >
            <Icon className={cn("h-4 w-4", active ? "text-brand-primary" : "text-text-muted")} />
            {label}
          </button>
        );
      })}
    </div>
  );
}

export interface RecallWorkspaceProps {
  query: string;
  onQueryChange: (value: string) => void;
  onRecall: () => void;
  isLoading: boolean;
  results: RecallResultWithTrace[];
  onSelectResult: (id: string) => void;
}

export function RecallWorkspace({
  query,
  onQueryChange,
  onRecall,
  isLoading,
  results,
  onSelectResult
}: RecallWorkspaceProps) {
  const canRecall = query.trim().length > 0 && !isLoading;

  return (
    <motion.section
      key="recall-mode"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="space-y-6"
    >
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-brand-soft bg-brand-soft/60 text-brand-primary shadow-glowBlue">
          <RecallIcon className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-text-primary text-2xl font-semibold">召回记忆</h2>
          <p className="text-text-muted">通过语义搜索找到相关的经历与笔记</p>
        </div>
      </div>

      <div className="rounded-3xl border border-surface-stroke/80 bg-surface-card/80 p-6 shadow-panel" role="search">
        <label className="text-sm font-medium uppercase tracking-[0.18em] text-text-muted" htmlFor="recall-query">
          输入记忆线索
        </label>
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-surface-stroke bg-bg-soft px-4">
          <input
            id="recall-query"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="例如：总结昨天数位笔记的要点…"
            className="h-16 flex-1 bg-transparent text-lg text-text-primary outline-none placeholder:text-text-muted"
            aria-label="召回记忆关键字"
          />
          <button
            type="button"
            onClick={onRecall}
            disabled={!canRecall}
            aria-busy={isLoading}
            className={cn(
              "rounded-full border px-6 py-2 text-sm font-semibold transition",
              canRecall
                ? "border-brand-primary/60 bg-brand-primary text-bg-base hover:bg-brand-strong"
                : "cursor-not-allowed border-surface-stroke/60 bg-transparent text-text-muted"
            )}
          >
            {isLoading ? "检索中…" : "开始召回"}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isLoading ? (
          <motion.div
            key="recall-skeleton"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
            role="status"
            aria-live="polite"
          >
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="animate-pulse rounded-2xl border border-surface-stroke/60 bg-surface-card/70 p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="h-4 w-2/3 rounded-full bg-surface-stroke/60" />
                  <div className="h-3 w-16 rounded-full bg-brand-soft/50" />
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-3 w-full rounded-full bg-surface-stroke/60" />
                  <div className="h-3 w-5/6 rounded-full bg-surface-stroke/60" />
                  <div className="h-3 w-2/3 rounded-full bg-surface-stroke/60" />
                </div>
              </div>
            ))}
          </motion.div>
        ) : results.length > 0 ? (
          <motion.div
            key="recall-results"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
            role="status"
            aria-live="polite"
          >
            <h3 className="text-sm font-semibold uppercase tracking-[0.22em] text-text-muted">相关记忆</h3>
            <div className="space-y-3">
              {results.map((result, index) => {
                const excerptId = `recall-result-${index}-excerpt`;
                const metadataId = `recall-result-${index}-metadata`;
                const metadataEntries = Object.entries(result.metadata ?? {}).filter(
                  ([key]) => key !== "excerpt"
                );
                const metadataPreview = metadataEntries.slice(0, 4);
                const hasMetadata = metadataPreview.length > 0;

                return (
                  <button
                    key={result.id}
                    type="button"
                    onClick={() => onSelectResult(result.id)}
                    className="w-full rounded-2xl border border-surface-stroke/70 bg-surface-card/80 p-5 text-left transition hover:border-brand-primary/60 hover:bg-surface-cardStrong hover:shadow-glowBlue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-soft"
                    aria-describedby={hasMetadata ? `${excerptId} ${metadataId}` : excerptId}
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-semibold text-text-primary">{result.text}</h4>
                      <span className="rounded-full border border-brand-soft bg-brand-soft/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-primary">
                        {result.score.toFixed(3)}
                      </span>
                    </div>
                    <p id={excerptId} className="mt-3 line-clamp-3 text-sm text-text-secondary">
                      {result.metadata?.excerpt ?? "（暂无摘要）"}
                    </p>
                    {hasMetadata ? (
                      <div
                        id={metadataId}
                        className="mt-4 flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.18em] text-text-muted"
                      >
                        {metadataPreview.map(([key, value]) => (
                          <span
                            key={key}
                            className="rounded-full border border-surface-stroke/60 bg-surface-card px-3 py-1"
                          >
                            {key}: {String(value)}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.section>
  );
}

export interface WriteWorkspaceProps {
  title: string;
  onTitleChange: (value: string) => void;
  content: string;
  onContentChange: (value: string) => void;
  tags: string;
  onTagsChange: (value: string) => void;
  metadata: string;
  onMetadataChange: (value: string) => void;
  onSubmit: () => void;
  isSaving: boolean;
}

export function WriteWorkspace({
  title,
  onTitleChange,
  content,
  onContentChange,
  tags,
  onTagsChange,
  metadata,
  onMetadataChange,
  onSubmit,
  isSaving
}: WriteWorkspaceProps) {
  const canSave = content.trim().length > 0 && !isSaving;

  return (
    <motion.section
      key="write-mode"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="space-y-6"
    >
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-brand-soft bg-brand-soft/60 text-brand-primary shadow-glowBlue">
          <WriteMemoryIcon className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-text-primary text-2xl font-semibold">写入新记忆</h2>
          <p className="text-text-muted">捕捉灵感，记录新的知识片段</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-3xl border border-surface-stroke/80 bg-surface-card/80 p-6 shadow-panel">
          <label className="sr-only" htmlFor="memory-title">
            记忆标题
          </label>
          <input
            id="memory-title"
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="记忆标题..."
            className="w-full bg-transparent text-xl font-semibold text-text-primary outline-none placeholder:text-text-muted"
          />
          <div className="my-4 h-px w-full bg-surface-stroke/60" />
          <label className="sr-only" htmlFor="memory-content">
            记忆正文
          </label>
          <textarea
            id="memory-content"
            value={content}
            onChange={(event) => onContentChange(event.target.value)}
            placeholder="详细描述这段记忆..."
            className="min-h-[280px] w-full resize-none rounded-2xl border border-surface-stroke bg-bg-soft/70 px-4 py-3 text-sm leading-relaxed text-text-secondary outline-none placeholder:text-text-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-soft"
          />
        </div>

        <div className="space-y-4 rounded-3xl border border-surface-stroke/80 bg-surface-card/80 p-6 shadow-panel">
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-text-muted" htmlFor="memory-tags">
            标签
          </label>
          <input
            id="memory-tags"
            value={tags}
            onChange={(event) => onTagsChange(event.target.value)}
            placeholder="使用逗号分隔多个标签…"
            className="w-full rounded-2xl border border-surface-stroke bg-bg-soft px-4 py-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-brand-primary"
          />
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-text-muted" htmlFor="memory-metadata">
            Metadata（JSON）
          </label>
          <textarea
            id="memory-metadata"
            value={metadata}
            onChange={(event) => onMetadataChange(event.target.value)}
            placeholder='例如 {"source":"notion","language":"zh"}'
            className="min-h-[120px] w-full resize-none rounded-2xl border border-surface-stroke bg-bg-soft px-4 py-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-brand-primary"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSave}
            aria-busy={isSaving}
            className={cn(
              "rounded-full border px-8 py-3 text-sm font-semibold transition",
              canSave
                ? "border-brand-primary/60 bg-brand-primary text-bg-base hover:bg-brand-strong"
                : "cursor-not-allowed border-surface-stroke/60 bg-transparent text-text-muted"
            )}
          >
            {isSaving ? "写入中…" : "保存记忆"}
          </button>
        </div>
      </div>
    </motion.section>
  );
}

export interface DetailsWorkspaceProps {
  memory: RecallResultWithTrace | null;
}

export function DetailsWorkspace({ memory }: DetailsWorkspaceProps) {
  const metadataEntries = useMemo(() => {
    if (!memory?.metadata) {
      return [];
    }
    return Object.entries(memory.metadata);
  }, [memory]);

  if (!memory) {
    return (
      <motion.section
        key="details-empty"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="flex h-full flex-col items-center justify-center rounded-3xl border border-dashed border-surface-stroke/60 bg-surface-card/60 text-text-muted"
      >
        选择一条记忆以查看详细信息
      </motion.section>
    );
  }

  return (
    <motion.section
      key={`details-${memory.id}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="space-y-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-brand-soft bg-brand-soft/60 text-brand-primary shadow-glowBlue">
          <DetailsIcon className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h2 className="text-text-primary text-2xl font-semibold">{memory.text}</h2>
          <p className="mt-1 text-sm text-text-muted">{memory.metadata?.timestamp ?? "最近写入"}</p>
        </div>
        <span className="rounded-full border border-brand-soft bg-brand-soft/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-primary">
          Score {memory.score.toFixed(3)}
        </span>
      </div>

      <div className="rounded-3xl border border-surface-stroke/80 bg-surface-card/80 p-8 text-lg leading-relaxed text-text-secondary shadow-panel">
        {memory.metadata?.excerpt ?? "暂无正文摘要。"}
      </div>

      {metadataEntries.length > 0 ? (
        <div className="rounded-3xl border border-surface-stroke/80 bg-surface-card/80 p-6 shadow-panel">
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-text-muted">元数据</h3>
          <dl className="mt-4 grid gap-3 text-sm text-text-secondary sm:grid-cols-2">
            {metadataEntries.map(([key, value]) => (
              <div key={key} className="rounded-2xl border border-surface-stroke/60 bg-bg-soft/60 px-4 py-3">
                <dt className="text-xs uppercase tracking-[0.18em] text-text-muted">{key}</dt>
                <dd className="mt-1 text-text-primary">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      {memory.ingests.length > 0 ? (
        <div className="rounded-3xl border border-surface-stroke/80 bg-surface-card/80 p-6 shadow-panel">
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-text-muted">来源追踪</h3>
          <ul className="mt-4 space-y-3 text-sm text-text-secondary">
            {memory.ingests.map((ingest) => (
              <li
                key={`${ingest.memoryId}-${ingest.hash}`}
                className="rounded-2xl border border-surface-stroke/60 bg-bg-soft/60 px-4 py-3"
              >
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-text-muted">
                  <span>{ingest.kind}</span>
                  <span>{new Date(ingest.timestampMs).toLocaleString()}</span>
                </div>
                <p className="mt-2 break-all text-sm text-text-secondary">{ingest.path}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </motion.section>
  );
}
