import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMemory, type RecallResult } from "../../hooks/useMemory";
import { useObserver, type ObserverIngest } from "../../hooks/useObserver";
import { useBackups } from "../../hooks/useBackups";
import { Sidebar } from "./components/Sidebar";
import { ChatHeader } from "./components/ChatHeader";
import { InsightPanel } from "./components/InsightPanel";
import {
  WorkspaceModeSwitcher,
  RecallWorkspace,
  WriteWorkspace,
  DetailsWorkspace
} from "./components/Workspace";
import type { FilterState } from "../memory-browser/types";
import type { RecallResultWithTrace } from "./types";
import { toast } from "../../components/Toast";
import SettingsModal from "./components/SettingsModal";
import { getWorkspaceLabel, type WorkspaceId } from "./constants";

type WorkspaceMode = "recall" | "write" | "details";

const DEFAULT_FILTERS: FilterState = {
  source: "",
  kind: "",
  minScore: 0,
  text: "",
  timeRange: "all"
};

export function ChatShell() {
  const {
    remember,
    recall,
    status: memoryStatus,
    isLoading,
    topK,
    clearResults
  } = useMemory();
  const {
    status: observerStatus,
    isLoading: observerLoading,
    refresh: refreshObserver
  } = useObserver();
  const {
    status: backupStatus,
    isLoading: backupLoading,
    refresh: refreshBackups
  } = useBackups();

  const [mode, setMode] = useState<WorkspaceMode>("recall");
  const [recallQuery, setRecallQuery] = useState("");
  const [writeTitle, setWriteTitle] = useState("");
  const [writeBody, setWriteBody] = useState("");
  const [writeTags, setWriteTags] = useState("");
  const [metadata, setMetadata] = useState("");
  const [limit, setLimit] = useState(topK);
  const [filters, setFilters] = useState<FilterState>({ ...DEFAULT_FILTERS });
  const [latestResults, setLatestResults] = useState<RecallResultWithTrace[]>([]);
  const [selectedMemoryId, setSelectedMemoryId] = useState<string | null>(null);
  const [recallCount, setRecallCount] = useState(0);
  const [isWriting, setIsWriting] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [insightOpen, setInsightOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState("gpt-4");
  const [temperature, setTemperature] = useState(0.7);
  const [workspace, setWorkspace] = useState<WorkspaceId>("work");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setLimit(topK);
  }, [topK]);

  useEffect(() => {
    refreshObserver();
    refreshBackups();
  }, [refreshObserver, refreshBackups]);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (!containerRef.current) {
        return;
      }
      const rect = containerRef.current.getBoundingClientRect();
      setMousePos({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) {
        return;
      }
      const key = event.key.toLowerCase();

      if (key === "k") {
        event.preventDefault();
        setMode("recall");
        setSidebarOpen(false);
      } else if (key === "n") {
        event.preventDefault();
        setMode("write");
        setSidebarOpen(false);
        setInsightOpen(false);
      } else if (key === ",") {
        event.preventDefault();
        setInsightOpen(false);
        setSidebarOpen(false);
        setSettingsOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const ingestsById = useMemo(() => {
    const map = new Map<string, ObserverIngest[]>();
    observerStatus?.recentIngests.forEach((ingest) => {
      const bucket = map.get(ingest.memoryId);
      if (bucket) {
        bucket.push(ingest);
      } else {
        map.set(ingest.memoryId, [ingest]);
      }
    });
    return map;
  }, [observerStatus]);

  const fallbackMemories = useMemo<RecallResultWithTrace[]>(() => {
    if (!observerStatus) {
      return [];
    }
    return observerStatus.recentIngests.map((ingest) => ({
      id: ingest.memoryId ?? ingest.hash,
      text: ingest.path.split("/").pop() ?? ingest.path,
      score: 0,
      metadata: {
        source: ingest.path,
        kind: ingest.kind,
        timestamp: new Date(ingest.timestampMs).toLocaleString()
      },
      ingests: [ingest]
    }));
  }, [observerStatus]);

  const memoryStream = latestResults.length > 0 ? latestResults : fallbackMemories;

  useEffect(() => {
    if (memoryStream.length === 0) {
      setSelectedMemoryId(null);
      return;
    }
    if (!selectedMemoryId || !memoryStream.find((item) => item.id === selectedMemoryId)) {
      setSelectedMemoryId(memoryStream[0].id);
    }
  }, [memoryStream, selectedMemoryId]);

  const filteredResults = useMemo(() => applyFilters(latestResults, filters), [latestResults, filters]);

  const selectedMemory = useMemo(() => {
    if (!selectedMemoryId) {
      return null;
    }
    return memoryStream.find((item) => item.id === selectedMemoryId) ?? null;
  }, [memoryStream, selectedMemoryId]);

  const errorMessages = useMemo(() => {
    const messages: string[] = [];
    if (memoryStatus?.kind === "error") {
      messages.push("记忆操作失败，请稍后再试。");
    }
    if (observerStatus?.lastError) {
      messages.push(`观察者：${observerStatus.lastError}`);
    }
    if (backupStatus?.last_error) {
      messages.push(`备份：${backupStatus.last_error}`);
    }
    return messages;
  }, [memoryStatus, observerStatus, backupStatus]);

  const handleRecall = useCallback(async () => {
    const trimmed = recallQuery.trim();
    if (!trimmed) {
      toast.info("请输入召回线索");
      return;
    }
    const results = await recall(trimmed, limit);
    clearResults();
    const traced = attachIngests(results, ingestsById);
    setLatestResults(traced);
    setRecallCount((prev) => prev + 1);
    if (traced.length > 0) {
      setSelectedMemoryId(traced[0].id);
      setMode("details");
    } else {
      setMode("recall");
    }
  }, [recallQuery, recall, limit, clearResults, ingestsById]);

  const handleWrite = useCallback(async () => {
    const trimmed = writeBody.trim();
    if (!trimmed) {
      toast.error("请填写记忆正文再写入");
      return;
    }

    let metadataObject: Record<string, unknown> = {};
    if (metadata.trim()) {
      try {
        metadataObject = { ...metadataObject, ...JSON.parse(metadata) };
      } catch {
        toast.error("Metadata 需要为合法 JSON");
        return;
      }
    }
    if (writeTitle.trim()) {
      metadataObject.title = writeTitle.trim();
    }
    if (writeTags.trim()) {
      metadataObject.tags = writeTags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
    }

    setIsWriting(true);
    try {
      const id = await remember(trimmed, JSON.stringify(metadataObject));
      if (id) {
        toast.success("记忆已写入");
        setMode("recall");
        setWriteBody("");
        setWriteTitle("");
        setWriteTags("");
        setMetadata("");
        setSelectedMemoryId(null);
        setSidebarOpen(false);
        setInsightOpen(false);
      } else {
        toast.error("写入失败，请稍后重试");
      }
    } catch {
      toast.error("写入失败，请检查日志");
    } finally {
      setIsWriting(false);
    }
  }, [metadata, remember, writeBody, writeTags, writeTitle]);

  const handleSelectMemory = useCallback(
    (id: string) => {
      setSelectedMemoryId(id);
      setMode("details");
      setSidebarOpen(false);
    },
    []
  );

  const handleOpenWrite = useCallback(() => {
    setMode("write");
    setSidebarOpen(false);
    setInsightOpen(false);
  }, []);

  const workspaceLabel = useMemo(() => getWorkspaceLabel(workspace), [workspace]);

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#05080f]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(45% 35% at 50% 0%, rgba(12,27,48,0.65), transparent 70%),
            linear-gradient(180deg, #0c111b 0%, #070a12 55%, #05060a 100%)
          `
        }}
      />
      <a
        href="#main-content"
        className="sr-only focus:absolute focus:left-1/2 focus:top-6 focus:z-50 focus:-translate-x-1/2 focus:rounded-full focus:border focus:border-brand-primary focus:bg-bg-base focus:px-4 focus:py-2 focus:text-sm focus:text-text-primary focus:shadow-glowBlue focus:outline-none focus-visible:not-sr-only"
      >
        跳到主要内容
      </a>
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-10 lg:px-14">
        <ChatHeader
          title={
            mode === "recall"
              ? "暗夜记忆对话"
              : mode === "write"
              ? "写入新的记忆"
              : selectedMemory?.text ?? "记忆详情"
          }
          subtitle={
            mode === "recall"
              ? "用自然语言唤起过去片段，或切换到写入模式记录新灵感。"
              : mode === "write"
              ? "一条记忆就是一段旅程，把你想保留的片段写下来。"
              : selectedMemory?.metadata?.excerpt ?? "查看记忆元数据、来源追踪以及甄别信息。"
          }
          recallCount={recallCount}
          isSyncing={observerStatus?.active ?? false}
          model={selectedModel}
          onToggleSidebar={memoryStream.length > 0 ? () => setSidebarOpen(true) : undefined}
          onTogglePanel={() => setInsightOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          />

        <div className="flex flex-1 flex-col gap-6 lg:flex-row">
          <Sidebar
            items={memoryStream}
            selectedId={selectedMemoryId}
            onSelect={handleSelectMemory}
            onWrite={handleOpenWrite}
            workspace={workspace}
            onWorkspaceChange={setWorkspace}
            onOpenSettings={() => setSettingsOpen(true)}
          />

          <main
            id="main-content"
            role="main"
            className="flex flex-1 flex-col rounded-3xl border border-[#1b2331] bg-[#0d1119]"
            tabIndex={-1}
          >
            <header className="flex items-center justify-between border-b border-[#1b2331] px-8 pb-4 pt-6">
              <WorkspaceModeSwitcher mode={mode} onModeChange={setMode} />
            </header>
            <div className="flex-1 overflow-y-auto px-8 py-8">
              <AnimatePresence mode="wait">
                {mode === "recall" && (
                  <RecallWorkspace
                    key="recall"
                    query={recallQuery}
                    onQueryChange={setRecallQuery}
                    onRecall={handleRecall}
                    isLoading={isLoading}
                    results={filteredResults}
                    onSelectResult={handleSelectMemory}
                    workspaceLabel={workspaceLabel}
                  />
                )}
                {mode === "write" && (
                  <WriteWorkspace
                    key="write"
                    title={writeTitle}
                    onTitleChange={setWriteTitle}
                    content={writeBody}
                    onContentChange={setWriteBody}
                    tags={writeTags}
                    onTagsChange={setWriteTags}
                    metadata={metadata}
                    onMetadataChange={setMetadata}
                    onSubmit={handleWrite}
                    isSaving={isWriting}
                  />
                )}
                {mode === "details" && <DetailsWorkspace key="details" memory={selectedMemory} />}
              </AnimatePresence>
            </div>
          </main>

          <div className="hidden xl:flex xl:w-[22rem]">
            <InsightPanel
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters({ ...DEFAULT_FILTERS })}
              sourceOptions={Array.from(
                new Set(latestResults.map((item) => item.metadata?.source).filter(Boolean))
              ) as string[]}
              kindOptions={Array.from(
                new Set(observerStatus?.recentIngests.map((ingest) => ingest.kind) ?? [])
              )}
              observerStatus={observerStatus}
              observerLoading={observerLoading}
              backupStatus={backupStatus}
              backupLoading={backupLoading}
              errorMessages={errorMessages}
              topK={limit}
              onTopKChange={setLimit}
              relatedItems={memoryStream.slice(0, 4)}
              onSelectMemory={handleSelectMemory}
            />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {sidebarOpen ? (
          <motion.div
            key="sidebar-overlay"
            className="fixed inset-0 z-40 flex justify-start lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0 bg-black/80"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              className="relative ml-auto flex h-full"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            >
              <Sidebar
                items={memoryStream}
                selectedId={selectedMemoryId}
                onSelect={handleSelectMemory}
                onWrite={handleOpenWrite}
                variant="overlay"
                workspace={workspace}
                onWorkspaceChange={setWorkspace}
                onClose={() => setSidebarOpen(false)}
                onOpenSettings={() => {
                  setSettingsOpen(true);
                  setSidebarOpen(false);
                }}
              />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {insightOpen ? (
          <motion.div
            key="insight-overlay"
            className="fixed inset-0 z-40 flex justify-end lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0 bg-black/80"
              onClick={() => setInsightOpen(false)}
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              className="relative flex h-full"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            >
              <InsightPanel
                filters={filters}
                onChange={setFilters}
                onReset={() => setFilters({ ...DEFAULT_FILTERS })}
                sourceOptions={Array.from(
                  new Set(latestResults.map((item) => item.metadata?.source).filter(Boolean))
                ) as string[]}
                kindOptions={Array.from(
                  new Set(observerStatus?.recentIngests.map((ingest) => ingest.kind) ?? [])
                )}
              observerStatus={observerStatus}
              observerLoading={observerLoading}
              backupStatus={backupStatus}
              backupLoading={backupLoading}
              errorMessages={errorMessages}
              topK={limit}
              onTopKChange={setLimit}
              relatedItems={memoryStream.slice(0, 4)}
              onSelectMemory={(id) => {
                handleSelectMemory(id);
                setInsightOpen(false);
              }}
              variant="overlay"
              onClose={() => setInsightOpen(false)}
            />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {settingsOpen ? (
        <SettingsModal
          onClose={() => setSettingsOpen(false)}
          observerStatus={observerStatus}
          backupStatus={backupStatus}
        />
      ) : null}
    </div>
  );
}

function applyFilters(results: RecallResultWithTrace[], filters: FilterState) {
  return results.filter((result) => {
    const matchesSource = !filters.source || result.metadata?.source === filters.source;
    const matchesScore = result.score >= filters.minScore;
    const matchesKind =
      !filters.kind ||
      result.ingests.some((ingest) => ingest.kind === filters.kind) ||
      result.metadata?.kind === filters.kind ||
      (Array.isArray(result.metadata?.tags) &&
        (result.metadata?.tags as unknown as string[]).includes(filters.kind as string));
    const textQuery = filters.text.trim().toLowerCase();
    const matchesText =
      textQuery.length === 0 ||
      result.text.toLowerCase().includes(textQuery) ||
      Object.values(result.metadata ?? {})
        .join(" ")
        .toLowerCase()
        .includes(textQuery);

    return matchesSource && matchesKind && matchesScore && matchesText;
  });
}

function attachIngests(
  results: RecallResult[],
  ingestsById: Map<string, ObserverIngest[]>
): RecallResultWithTrace[] {
  return results.map((result) => ({
    ...result,
    ingests: ingestsById.get(result.id) ?? []
  }));
}
