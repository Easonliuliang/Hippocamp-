import { useCallback, useEffect, useMemo, useState } from "react";
import { invoke } from "../lib/tauri";

type ObserverKind = "markdown" | "plain_text" | "code";

interface RawObserverIngest {
  memory_id: string;
  path: string;
  kind: ObserverKind;
  hash: string;
  timestamp_ms: number;
}

interface RawObserverStatus {
  active: boolean;
  watching: string[];
  pending_paths: number;
  recent_ingests: RawObserverIngest[];
  last_error?: string | null;
}

export interface ObserverIngest {
  memoryId: string;
  path: string;
  kind: ObserverKind;
  hash: string;
  timestampMs: number;
}

export interface ObserverStatus {
  active: boolean;
  watching: string[];
  pendingPaths: number;
  recentIngests: ObserverIngest[];
  lastError: string | null;
  fetchedAt: number;
}

export interface UseObserverResult {
  status: ObserverStatus | null;
  isLoading: boolean;
  isBusy: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
}

const DEFAULT_POLL_INTERVAL = 5000;

function mapStatus(raw: RawObserverStatus): ObserverStatus {
  return {
    active: raw.active,
    watching: raw.watching,
    pendingPaths: raw.pending_paths,
    recentIngests: raw.recent_ingests.map((ingest) => ({
      memoryId: ingest.memory_id,
      path: ingest.path,
      kind: ingest.kind,
      hash: ingest.hash,
      timestampMs: ingest.timestamp_ms
    })),
    lastError: raw.last_error ?? null,
    fetchedAt: Date.now()
  };
}

export function useObserver(pollInterval = DEFAULT_POLL_INTERVAL): UseObserverResult {
  const [status, setStatus] = useState<ObserverStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const raw = await invoke<RawObserverStatus>("observer_status");
      setStatus(mapStatus(raw));
      setError(raw.last_error ?? null);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch observer status.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (pollInterval <= 0) {
      return;
    }
    const intervalId = window.setInterval(() => {
      refresh();
    }, pollInterval);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [pollInterval, refresh]);

  const pause = useCallback(async () => {
    if (isBusy) {
      return;
    }
    setIsBusy(true);
    try {
      await invoke<boolean>("observer_pause");
    } catch (err) {
      console.error(err);
      setError("Failed to pause observer.");
    } finally {
      setIsBusy(false);
      await refresh();
    }
  }, [isBusy, refresh]);

  const resume = useCallback(async () => {
    if (isBusy) {
      return;
    }
    setIsBusy(true);
    try {
      await invoke<boolean>("observer_resume");
    } catch (err) {
      console.error(err);
      setError("Failed to resume observer.");
    } finally {
      setIsBusy(false);
      await refresh();
    }
  }, [isBusy, refresh]);

  const derivedError = useMemo(() => {
    if (error) {
      return error;
    }
    return status?.lastError ?? null;
  }, [error, status]);

  return {
    status,
    isLoading,
    isBusy,
    error: derivedError,
    refresh,
    pause,
    resume
  };
}
