import { useCallback, useMemo, useState } from "react";
import { invoke } from "../lib/tauri";
import { Metadata, parseMetadata } from "../utils/metadata";
export type { Metadata } from "../utils/metadata";

export interface RecallResult {
  id: string;
  text: string;
  score: number;
  metadata: Metadata;
}

export type MemoryStatusCode =
  | "remember.empty_text"
  | "remember.error"
  | "remember.success"
  | "recall.empty_query"
  | "recall.error"
  | "recall.none";

export type MemoryStatusKind = "info" | "success" | "error";

export interface MemoryStatus {
  code: MemoryStatusCode;
  kind: MemoryStatusKind;
  context?: Record<string, string | number>;
}

const DEFAULT_TOP_K = 5;

export function useMemory() {
  const [results, setResults] = useState<RecallResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<MemoryStatus | null>(null);
  const [topK, setTopK] = useState(DEFAULT_TOP_K);

  const remember = useCallback(async (text: string, metadataRaw: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      setStatus({
        code: "remember.empty_text",
        kind: "error"
      });
      return null;
    }

    try {
      const metadata = parseMetadata(metadataRaw);
      const id = await invoke<string>("remember", {
        text: trimmed,
        metadata
      });
      setStatus({
        code: "remember.success",
        kind: "success",
        context: { id }
      });
      return id;
    } catch (error) {
      console.error(error);
      setStatus({
        code: "remember.error",
        kind: "error"
      });
      return null;
    }
  }, []);

  const recall = useCallback(
    async (query: string, requestedTopK?: number) => {
      const trimmed = query.trim();
      if (!trimmed) {
        setStatus({
          code: "recall.empty_query",
          kind: "error"
        });
        return [];
      }

      setIsLoading(true);
      setStatus(null);
      try {
        const limit = requestedTopK ?? topK;
        const recalled = await invoke<RecallResult[]>("recall", {
          query: trimmed,
          k: limit
        });
        setTopK(limit);
        setResults(recalled);
        if (recalled.length === 0) {
          setStatus({
            code: "recall.none",
            kind: "info"
          });
        }
        return recalled;
      } catch (error) {
        console.error(error);
        setStatus({
          code: "recall.error",
          kind: "error"
        });
        return [];
      } finally {
        setIsLoading(false);
      }
    },
    [topK]
  );

  const clearResults = useCallback(() => {
    setResults([]);
  }, []);

  return useMemo(
    () => ({
      remember,
      recall,
      clearResults,
      results,
      isLoading,
      status,
      topK
    }),
    [remember, recall, clearResults, results, isLoading, status, topK]
  );
}
