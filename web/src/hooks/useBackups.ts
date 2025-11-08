import { useCallback, useEffect, useMemo, useState } from "react";
import { invoke } from "../lib/tauri";

export interface BackupSummary {
  path: string;
  record_count: number;
  timestamp_ms: number;
}

export interface BackupStatus {
  directory: string;
  interval_secs: number;
  retain: number;
  last_backup: BackupSummary | null;
  last_error: string | null;
}

export interface BackupSchedulePayload {
  directory?: string;
  intervalMinutes?: number;
  retain?: number;
}

export function useBackups() {
  const [status, setStatus] = useState<BackupStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await invoke<BackupStatus>("get_backup_status");
      setStatus({
        ...response,
        last_backup: response.last_backup ?? null,
        last_error: response.last_error ?? null
      });
    } catch (err) {
      console.error(err);
      setError("Failed to load backup status.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const trigger = useCallback(async () => {
    try {
      const summary = await invoke<BackupSummary>("trigger_backup");
      await refresh();
      return summary;
    } catch (err) {
      console.error(err);
      setError("Failed to trigger backup.");
      throw err;
    }
  }, [refresh]);

  const updateSchedule = useCallback(
    async (payload: BackupSchedulePayload) => {
      try {
        const updated = await invoke<BackupStatus>("update_backup_schedule", {
          request: {
            directory: payload.directory,
            intervalMinutes: payload.intervalMinutes,
            retain: payload.retain
          }
        });
        setStatus({
          ...updated,
          last_backup: updated.last_backup ?? null,
          last_error: updated.last_error ?? null
        });
        return updated;
      } catch (err) {
        console.error(err);
        setError("Failed to update backup schedule.");
        throw err;
      }
    },
    []
  );

  const exportMemories = useCallback(async (path: string) => {
    try {
      const savedPath = await invoke<string>("export_memories", { path });
      return savedPath;
    } catch (err) {
      console.error(err);
      setError("Failed to export memories.");
      throw err;
    }
  }, []);

  const importMemories = useCallback(
    async (path: string) => {
      try {
        const count = await invoke<number>("import_memories", { path });
        await refresh();
        return count;
      } catch (err) {
        console.error(err);
        setError("Failed to import snapshot.");
        throw err;
      }
    },
    [refresh]
  );

  const intervalMinutes = useMemo(() => {
    if (!status) {
      return 0;
    }
    return Math.max(1, Math.round(status.interval_secs / 60));
  }, [status]);

  return {
    status,
    isLoading,
    error,
    refresh,
    trigger,
    updateSchedule,
    exportMemories,
    importMemories,
    intervalMinutes
  };
}
