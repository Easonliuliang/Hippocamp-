import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { LayoutList, LayoutGrid, Network, Search, Plus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { RecallResultWithTrace } from "../types";
import { cn } from "../../../utils/cn";
import { RecallIcon, WriteMemoryIcon, DetailsIcon, MemoryIcon } from "../../../components/icons/figma";

type WorkspaceMode = "recall" | "write" | "details";

export interface WorkspaceModeSwitcherProps {
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
}

const modes: Array<{ id: WorkspaceMode; label: string }> = [
  { id: "recall", label: "召回" },
  { id: "write", label: "写入" },
  { id: "details", label: "详情" }
];

const VIEW_OPTIONS: Array<{ id: "list" | "card" | "graph"; label: string; icon: LucideIcon }> =
  [
    { id: "list", label: "列表", icon: LayoutList },
    { id: "card", label: "卡片", icon: LayoutGrid },
    { id: "graph", label: "图谱", icon: Network }
  ];

export function WorkspaceModeSwitcher({ mode, onModeChange }: WorkspaceModeSwitcherProps) {
  return (
    <nav
      aria-label="工作区模式切换"
      className="relative flex items-center gap-10 border-b border-[#1b2331] pb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#7b8a9f]"
    >
      {modes.map(({ id, label }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onModeChange(id)}
            aria-pressed={active}
            className={cn(
              "relative px-2 py-2 transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f141d] hover:text-text-primary",
              active
                ? "text-brand-primary after:absolute after:bottom-[-9px] after:left-0 after:right-0 after:h-0.5 after:rounded-full after:bg-brand-primary"
                : undefined
            )}
          >
            {label}
          </button>
        );
      })}
    </nav>
  );
}

export interface RecallWorkspaceProps {
  query: string;
  onQueryChange: (value: string) => void;
  onRecall: () => void;
  isLoading: boolean;
  results: RecallResultWithTrace[];
  onSelectResult: (id: string) => void;
  workspaceLabel: string;
}

export function RecallWorkspace({
  query,
  onQueryChange,
  onRecall,
  isLoading,
  results,
  onSelectResult,
  workspaceLabel
}: RecallWorkspaceProps) {
  const [viewMode, setViewMode] = useState<"list" | "card" | "graph">("list");
  const canRecall = query.trim().length > 0 && !isLoading;

  return (
    <motion.section
      key="recall-mode"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-[#1b2331] bg-[#0c1119]"
    >
      <header className="border-b border-[#1b2331] px-6 py-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:gap-6">
          <div className="flex w-full flex-1 flex-col gap-2">
            <label
              className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7b8a9f]"
              htmlFor="recall-query"
            >
              输入记忆线索
            </label>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-primary/70">
                  <Search className="h-4 w-4" aria-hidden="true" />
                </span>
                <input
                  id="recall-query"
                  value={query}
                  onChange={(event) => onQueryChange(event.target.value)}
                  placeholder="通过关键词或语义召回记忆..."
                  className="h-12 w-full rounded-xl border border-[#1f2a38] bg-[#090e15] pl-11 pr-4 text-sm text-[#e2ecff] placeholder:text-[#556278] focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary/40"
                  aria-label="召回记忆关键字"
                />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3 lg:min-w-[320px]">
                <button
                  type="button"
                  onClick={onRecall}
                  disabled={!canRecall}
                  aria-busy={isLoading}
                  className={cn(
                    "inline-flex h-12 min-w-[128px] items-center justify-center gap-3 rounded-xl border text-[11px] font-semibold uppercase tracking-[0.24em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1119]",
                    canRecall
                      ? "border-brand-primary/80 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20"
                      : "cursor-not-allowed border-[#1f2a38] bg-[#0d121b] text-text-muted"
                  )}
                >
                  <RecallIcon className="h-4 w-4" />
                  {isLoading ? "检索中…" : "召回"}
                </button>
                <div className="flex items-center justify-end gap-2">
                  {VIEW_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isActive = viewMode === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setViewMode(option.id)}
                        className={cn(
                          "group inline-flex h-11 w-11 items-center justify-center rounded-xl border text-text-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1119]",
                          isActive
                            ? "border-brand-primary/70 bg-brand-primary/10 text-brand-primary"
                            : "border-[#1f2a38] bg-[#0d121b] hover:border-brand-primary/60 hover:text-text-primary"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="sr-only">{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 text-xs text-[#9da8ba]">
          <p>输入关键词或语义召回你的记忆库…（当前工作区：{workspaceLabel}）</p>
          <p className="mt-1 text-[#6b768a]">快捷键：Cmd+K</p>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="recall-loading"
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
              className="animate-pulse rounded-2xl border border-[#1f2a3b] bg-[#0e141d] p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-4 w-2/3 rounded-full bg-text-primary/10" />
                    <div className="h-3 w-16 rounded-full bg-brand-primary/20" />
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="h-3 w-full rounded-full bg-text-primary/10" />
                    <div className="h-3 w-5/6 rounded-full bg-text-primary/10" />
                    <div className="h-3 w-2/3 rounded-full bg-text-primary/10" />
                  </div>
                </div>
              ))}
            </motion.div>
          ) : results.length === 0 ? (
            <motion.div
              key="recall-empty"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="flex flex-1 flex-col items-center justify-center gap-6 text-center text-text-secondary"
            >
              <div className="relative flex h-44 w-44 items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_32%,rgba(26,121,191,0.22),rgba(6,14,32,0))]" />
                <span className="absolute inset-0 rounded-full border border-brand-primary/30 opacity-70" />
                <span className="absolute h-52 w-52 rounded-full bg-brand-primary/10 blur-3xl" />
                <span className="relative flex h-[6.2rem] w-[6.2rem] items-center justify-center rounded-2xl border border-brand-primary/40 bg-[#0d121b] shadow-[0_20px_50px_rgba(32,120,190,0.35)]">
                  <Plus className="h-10 w-10 text-brand-primary" aria-hidden="true" />
                </span>
              </div>
              <div className="space-y-2">
                <p className="text-lg font-semibold text-text-primary tracking-[0.08em]">开始回忆</p>
                <p className="text-sm text-text-secondary/90">
                  输入关键词，即可在你的记忆库中快速召回。（工作区：{workspaceLabel}）
                </p>
                <p className="text-xs text-text-muted tracking-[0.22em]">快捷键：Cmd+K</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`recall-results-${viewMode}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className={
                viewMode === "graph"
                  ? "flex flex-1 items-center justify-center"
                  : viewMode === "card"
                  ? "grid gap-4 sm:grid-cols-2"
                  : "space-y-4"
              }
              role="status"
              aria-live="polite"
            >
              {viewMode === "graph" ? (
                <GraphView query={query} results={results} />
              ) : (
                results.map((result, index) => {
                  const metadataEntries = Object.entries(result.metadata ?? {}).filter(
                    ([key]) => key !== "excerpt"
                  );
                  const metadataPreview = metadataEntries.slice(0, 4);
                  const excerpt = result.metadata?.excerpt ?? "（暂无摘要）";
                  const content = (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <h4 className="line-clamp-2 text-left text-lg font-semibold text-text-primary">
                          {result.text}
                        </h4>
                        <span className="rounded-full border border-brand-primary/50 bg-[#102136] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-primary">
                          {result.score.toFixed(3)}
                        </span>
                      </div>
                      <p className="mt-3 line-clamp-3 text-left text-sm text-text-secondary">{excerpt}</p>
                      {metadataPreview.length > 0 ? (
                        <div className="mt-4 flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.18em] text-text-muted">
                          {metadataPreview.map(([key, value]) => (
                            <span
                              key={`${result.id}-${key}`}
                              className="rounded-full border border-[#1f2a38] bg-[#0f1725] px-3 py-1 text-[#8d9bb1]"
                            >
                              {key}: {String(value)}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </>
                  );

                  const baseClasses =
                    "group rounded-2xl border border-[#1b2331] bg-[#0f141d] p-5 text-left text-[#b1bccf] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1119] hover:border-brand-primary/70 hover:bg-[#111a27] hover:text-text-primary";
                  return viewMode === "card" ? (
                    <button
                      key={result.id}
                      type="button"
                      onClick={() => onSelectResult(result.id)}
                      className={cn("flex h-full flex-col justify-between", baseClasses)}
                      style={{ animation: `slide-up-fade 0.5s ease-out ${index * 0.05}s forwards` }}
                    >
                      {content}
                    </button>
                  ) : (
                    <button
                      key={result.id}
                      type="button"
                      onClick={() => onSelectResult(result.id)}
                      className={cn("w-full", baseClasses)}
                      style={{ animation: `slide-up-fade 0.5s ease-out ${index * 0.05}s forwards` }}
                    >
                      {content}
                    </button>
                  );
                })
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}

function RecallResults({
  results,
  viewMode,
  onSelectResult,
  query
}: {
  results: RecallResultWithTrace[];
  viewMode: "list" | "card" | "graph";
  onSelectResult: (id: string) => void;
  query: string;
}) {
  if (viewMode === "graph") {
    return (
      <motion.div
        key="graph-view"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.2 }}
        className="flex h-full items-center justify-center"
      >
        <GraphView query={query} results={results} />
      </motion.div>
    );
  }

  return (
    <motion.div
      key="result-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.2 }}
      className={viewMode === "card" ? "grid gap-4 sm:grid-cols-2" : "space-y-4"}
    >
      {results.map((result, index) => {
        const metadataEntries = Object.entries(result.metadata ?? {}).filter(([key]) => key !== "excerpt");
        const metadataPreview = metadataEntries.slice(0, 4);
        const excerpt = result.metadata?.excerpt ?? "（暂无摘要）";
        const content = (
          <div className="text-left text-muted-foreground">
            <div className="flex items-center justify-between gap-3">
              <h4 className="line-clamp-2 text-lg font-semibold text-foreground">{result.text}</h4>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
                {result.score.toFixed(3)}
              </span>
            </div>
            <p className="mt-3 line-clamp-3 text-sm">{excerpt}</p>
            {metadataPreview.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                {metadataPreview.map(([key, value]) => (
                  <span key={`${result.id}-${key}`} className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                    {key}: {String(value)}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        );

        const baseClasses =
          "group rounded-2xl border border-white/10 bg-white/5 p-5 text-left transition hover:border-accent/40 hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60";

        return (
          <button
            key={result.id}
            type="button"
            onClick={() => onSelectResult(result.id)}
            className={viewMode === "card" ? cn(baseClasses, "flex h-full flex-col justify-between") : baseClasses}
            style={{ animation: `slide-up-fade 0.5s ease-out ${index * 0.05}s forwards` }}
          >
            {content}
          </button>
        );
      })}
    </motion.div>
  );
}

const GRAPH_POSITIONS = [
  { x: 50, y: 8 },
  { x: 82, y: 30 },
  { x: 84, y: 68 },
  { x: 50, y: 90 },
  { x: 18, y: 70 },
  { x: 16, y: 32 }
];

function GraphView({ query, results }: { query: string; results: RecallResultWithTrace[] }) {
  const nodes = results.slice(0, 6);
  const center = { x: 50, y: 50 };

  return (
    <motion.div
      className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-muted-foreground"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <svg className="absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {nodes.map((_, index) => {
          const pos = GRAPH_POSITIONS[index % GRAPH_POSITIONS.length];
          return (
            <line
              key={`edge-${index}`}
              x1={center.x}
              y1={center.y}
              x2={pos.x}
              y2={pos.y}
              stroke="rgba(82,174,255,0.28)"
              strokeWidth={0.6}
            />
          );
        })}
        <circle cx={center.x} cy={center.y} r={1.4} fill="rgba(82,174,255,0.65)" />
      </svg>

      <motion.div
        className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full border border-accent/40 bg-accent/20 text-center text-foreground shadow-[0_0_38px_rgba(82,174,255,0.35)]"
        initial={{ scale: 0.92 }}
        animate={{ scale: [0.96, 1.05, 0.96] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <MemoryIcon className="h-6 w-6" />
        <p className="mt-2 px-3 text-[11px] uppercase tracking-[0.22em] text-brand-primary">
          核心线索
        </p>
        <p className="mt-1 px-3 text-xs text-text-secondary line-clamp-2">
          {query.trim() || "语义召回"}
        </p>
      </motion.div>

      {nodes.map((result, index) => {
        const pos = GRAPH_POSITIONS[index % GRAPH_POSITIONS.length];
        return (
          <motion.div
            key={result.id}
            className="group absolute flex w-28 flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-center text-xs text-muted-foreground transition hover:border-accent/40 hover:bg-accent/5 hover:text-foreground"
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              transform: "translate(-50%, -50%)"
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.12 + index * 0.05, type: "spring", stiffness: 220, damping: 20 }}
          >
            <span className="rounded-full border border-brand-primary/30 bg-brand-primary/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-primary">
              {result.score.toFixed(2)}
            </span>
            <span className="line-clamp-2 text-[0.72rem]">{result.text}</span>
            <span className="uppercase tracking-[0.18em] text-[10px] text-brand-primary/70">
              {result.metadata?.source ?? "未知"}
            </span>
          </motion.div>
        );
      })}
    </motion.div>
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
  const tagSuggestions = ["AI", "编程", "设计", "学习", "研究", "生活"];
  const currentTags = tags
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
  const [showTagMenu, setShowTagMenu] = useState(false);

  const appendTag = (tag: string) => {
    if (currentTags.includes(tag)) {
      return;
    }
    const next = [...currentTags, tag].join(", ");
    onTagsChange(next);
  };

  const removeTag = (tag: string) => {
    const next = currentTags.filter((item) => item !== tag).join(", ");
    onTagsChange(next);
  };

  const handleClear = () => {
    onTitleChange("");
    onContentChange("");
    onTagsChange("");
    onMetadataChange("");
  };

  return (
    <motion.section
      key="write-mode"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="glass-dark flex h-full flex-col overflow-hidden rounded-3xl border border-white/10"
    >
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
          <div className="flex items-start gap-4">
            <div className="glass h-12 w-12 rounded-xl text-accent">
              <div className="flex h-full w-full items-center justify-center">
                <WriteMemoryIcon className="h-6 w-6" />
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Write</p>
              <h2 className="mt-1 text-2xl font-semibold text-foreground">写入新记忆</h2>
              <p className="text-sm text-muted-foreground">捕捉灵感，记录新的知识片段</p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-foreground" htmlFor="memory-title">
              标题 *
            </label>
            <input
              id="memory-title"
              value={title}
              onChange={(event) => onTitleChange(event.target.value)}
              placeholder="给你的记忆起个标题..."
              className="glass-input w-full text-lg font-semibold placeholder:text-muted-foreground"
            />
          </div>

          <div className="space-y-3">
            <label
              className="text-sm font-medium text-foreground"
              htmlFor="memory-content"
            >
              详细内容 *（支持 Markdown）
            </label>
            <textarea
              id="memory-content"
              value={content}
              onChange={(event) => onContentChange(event.target.value)}
              placeholder="详细描述这段记忆…"
              className="glass-input min-h-[280px] w-full resize-none text-sm leading-relaxed placeholder:text-muted-foreground"
            />
            <p className="text-xs text-muted-foreground">提示：⌘ + Enter 快速保存，支持粘贴代码片段。</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3 relative">
              <label
                className="text-sm font-medium text-foreground"
                htmlFor="memory-tags"
              >
                标签
              </label>
              <input
                id="memory-tags"
                value={tags}
                onChange={(event) => onTagsChange(event.target.value)}
                placeholder="使用逗号分隔多个标签…"
                onFocus={() => setShowTagMenu(true)}
                onBlur={() => setTimeout(() => setShowTagMenu(false), 150)}
                className="glass-input w-full"
              />
              {showTagMenu ? (
                <div className="glass absolute z-20 mt-1 max-w-sm rounded-xl border border-white/10">
                  {tagSuggestions.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => appendTag(tag)}
                      className="block w-full px-3 py-2 text-left text-sm text-foreground hover:bg-white/10"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              ) : null}
              <div className="flex flex-wrap gap-2">
                {tagSuggestions.map((tag) => {
                  const active = currentTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => appendTag(tag)}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-medium transition",
                        active
                          ? "bg-accent/25 text-accent"
                          : "glass text-muted-foreground hover:bg-white/15"
                      )}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
              {currentTags.length > 0 ? (
                <div className="flex flex-wrap gap-2 text-xs text-text-secondary">
                  {currentTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="group inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/5 px-2.5 py-1 text-muted-foreground transition hover:border-accent/40 hover:bg-accent/10 hover:text-accent"
                    >
                      <span>{tag}</span>
                      <span className="text-[10px] group-hover:text-accent">×</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="space-y-3">
              <label
                className="text-sm font-medium text-foreground"
                htmlFor="memory-metadata"
              >
                Metadata（JSON 或 key=value）
              </label>
              <textarea
                id="memory-metadata"
                value={metadata}
                onChange={(event) => onMetadataChange(event.target.value)}
                placeholder='例如 {"source":"notion","language":"zh"} 或 source=notion,language=zh'
                className="glass-input h-32 w-full resize-none text-sm placeholder:text-muted-foreground"
              />
              <p className="text-xs text-muted-foreground">
                示例：
                <code className="ml-1 rounded bg-white/10 px-2 py-1 text-[11px] text-muted-foreground">
                  {"{\"source\":\"notion\"}"}
                </code>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 px-6 py-5">
        <div className="mx-auto flex w-full max-w-3xl gap-3">
          <button
            type="button"
            onClick={handleClear}
            className="glass flex-1 rounded-xl py-3 text-sm font-semibold text-foreground transition hover:bg-white/15"
          >
            清空
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSave}
            aria-busy={isSaving}
            className={cn(
              "flex-1 items-center justify-center gap-2 rounded-xl border px-6 py-3 text-sm font-semibold transition",
              canSave
                ? "border-accent/40 bg-accent text-black shadow-[0_16px_32px_rgba(62,139,255,0.28)] hover:bg-accent/90"
                : "cursor-not-allowed border-white/10 bg-transparent text-muted-foreground"
            )}
          >
            <WriteMemoryIcon className="h-4 w-4" />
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
        className="glass-dark flex h-full flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 text-muted-foreground"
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
      className="glass-dark flex h-full flex-col overflow-hidden rounded-3xl border border-white/10"
    >
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
          <div className="flex items-start gap-4">
            <div className="glass h-12 w-12 rounded-xl text-accent">
              <div className="flex h-full w-full items-center justify-center">
                <DetailsIcon className="h-6 w-6" />
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-semibold text-foreground">{memory.text}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {memory.metadata?.timestamp ?? "最近写入"} · ID {memory.id}
              </p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
              {memory.score.toFixed(3)}
            </span>
          </div>

          <div className="glass-card px-5 py-6 text-base leading-relaxed text-muted-foreground">
            {memory.metadata?.excerpt ?? "暂无正文摘要。"}
          </div>

          {metadataEntries.length > 0 ? (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">元数据</h3>
              <dl className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                {metadataEntries.map(([key, value]) => (
                  <div key={key} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <dt className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{key}</dt>
                    <dd className="mt-1 break-all text-foreground">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {memory.ingests.length > 0 ? (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">来源追踪</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {memory.ingests.map((ingest) => (
                  <li
                    key={`${ingest.memoryId}-${ingest.hash}`}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                      <span>{ingest.kind}</span>
                      <time dateTime={new Date(ingest.timestampMs).toISOString()}>
                        {new Date(ingest.timestampMs).toLocaleString()}
                      </time>
                    </div>
                    <p className="mt-2 break-all text-sm">{ingest.path}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </motion.section>
  );
}
