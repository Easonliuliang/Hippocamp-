import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState
} from "react";

type Locale = "en" | "zh";

type TranslationValue = string | number;

interface TranslationDict {
  [key: string]: string | TranslationDict;
}

interface I18nContextValue {
  locale: Locale;
  availableLocales: Locale[];
  setLocale: (locale: Locale) => void;
  t: (key: string, values?: Record<string, TranslationValue>) => string;
}

const translations: Record<Locale, TranslationDict> = {
  en: {
    app: {
      title: "Hippocamp · Memory Browser",
      subtitle:
        "Capture new memories, search the vector store, and trace ingested sources.",
      localeToggle: "Language"
    },
    remember: {
      title: "Remember",
      textLabel: "Text",
      textPlaceholder: "Implemented vector recall with cosine similarity.",
      metadataLabel: "Metadata (JSON or key=value pairs)",
      metadataPlaceholder: '{"source":"notes.md"} or source=notes.md',
      action: "Remember"
    },
    recall: {
      title: "Recall",
      queryLabel: "Query",
      queryPlaceholder: "Search for…",
      topKLabel: "Top K",
      recall: "Recall",
      clear: "Clear"
    },
    filters: {
      title: "Filters",
      info: "Refine results by source, ingest kind, score, or text.",
      sourceLabel: "Source",
      sourceAny: "Any source",
      kindLabel: "Ingest kind",
      kindAny: "Any kind",
      minScoreLabel: "Minimum score",
      textLabel: "Fuzzy match",
      textPlaceholder: "api proxy",
      reset: "Reset filters"
    },
    observer: {
      title: "Observer",
      stateActive: "Active",
      statePaused: "Paused",
      watching: "Watching",
      pending: "Pending changes",
      lastPoll: "Last poll",
      pause: "Pause Observer",
      resume: "Resume Observer",
      refresh: "Refresh",
      loading: "Loading observer status…",
      none: "No recent ingests recorded.",
      recent: "Recent ingests"
    },
    backups: {
      title: "Backups",
      description: "Export, import, and schedule automated memory backups.",
      trigger: "Trigger backup",
      triggering: "Creating…",
      refresh: "Refresh",
      directory: "Directory",
      interval: "Interval (minutes)",
      retain: "Retain",
      lastBackup: "Last backup",
      lastError: "Last error",
      records: "{{count}} records",
      never: "No backups yet.",
      scheduleTitle: "Schedule",
      scheduleHint: "Pick a destination, cadence, and retention window for automated snapshots.",
      scheduleAction: "Save schedule",
      saving: "Saving…",
      exportTitle: "Export snapshot",
      exportLabel: "Write snapshot to",
      exportPlaceholder: "~/Desktop/hippocamp-export.json",
      exportAction: "Export",
      exporting: "Exporting…",
      importTitle: "Import snapshot",
      importLabel: "Restore from",
      importPlaceholder: "~/Downloads/hippocamp-backup.json",
      importAction: "Import",
      importing: "Importing…",
      statusScheduleSuccess: "Backup schedule updated.",
      statusScheduleError: "Failed to update backup schedule.",
      statusTriggerSuccess: "Backup saved to {{path}} ({{records}} records).",
      statusTriggerError: "Backup failed to run.",
      statusExportMissing: "Provide a path before exporting.",
      statusExportSuccess: "Snapshot exported to {{path}}.",
      statusExportError: "Export failed.",
      statusImportMissing: "Provide a snapshot path before importing.",
      statusImportSuccess: "Imported {{count}} memories from snapshot.",
      statusImportError: "Import failed."
    },
    results: {
      title: "Results",
      empty: "No results yet. Try storing and recalling.",
      noMatch: "No results matched the active filters.",
      loading: "Searching memories…",
      score: "score",
      metadata: "Metadata",
      sourceTrace: "Source trace",
      sourceUnknown: "No source trace available."
    },
    ingest: {
      timestamp: "Ingested at",
      path: "Path",
      hash: "Hash"
    },
    status: {
      "remember.empty_text": "Please enter text to remember.",
      "remember.error": "Failed to store memory. See console for details.",
      "remember.success": "Stored memory as {{id}}.",
      "recall.empty_query": "Please enter a query to recall.",
      "recall.error": "Failed to recall memories. See console for details.",
      "recall.none": "No memories matched the query."
    }
  },
  zh: {
    app: {
      title: "Hippocamp · 记忆浏览器",
      subtitle: "手动写入记忆、查询向量存储，并追溯采集来源。",
      localeToggle: "语言"
    },
    remember: {
      title: "写入记忆",
      textLabel: "内容",
      textPlaceholder: "例如：使用余弦相似度完成向量召回。",
      metadataLabel: "元数据（JSON 或 key=value）",
      metadataPlaceholder: '{"source":"notes.md"} 或 source=notes.md',
      action: "写入"
    },
    recall: {
      title: "召回",
      queryLabel: "查询",
      queryPlaceholder: "请输入检索条件…",
      topKLabel: "返回数量",
      recall: "召回",
      clear: "清空"
    },
    filters: {
      title: "筛选",
      info: "按来源、采集类型、得分或文本进一步过滤结果。",
      sourceLabel: "来源",
      sourceAny: "全部来源",
      kindLabel: "采集类型",
      kindAny: "全部类型",
      minScoreLabel: "最低得分",
      textLabel: "模糊匹配",
      textPlaceholder: "全文或元数据匹配",
      reset: "重置筛选"
    },
    observer: {
      title: "观察器",
      stateActive: "运行中",
      statePaused: "已暂停",
      watching: "监控目录",
      pending: "待处理变更",
      lastPoll: "最近轮询",
      pause: "暂停观察器",
      resume: "恢复观察器",
      refresh: "刷新",
      loading: "正在加载观察器状态…",
      none: "暂无采集记录。",
      recent: "最新采集"
    },
    backups: {
      title: "备份",
      description: "导入导出向量存储，并配置自动备份。",
      trigger: "立即备份",
      triggering: "生成中…",
      refresh: "刷新",
      directory: "备份目录",
      interval: "周期（分钟）",
      retain: "保留份数",
      lastBackup: "最近备份",
      lastError: "最近错误",
      records: "共 {{count}} 条",
      never: "尚未生成备份。",
      scheduleTitle: "备份计划",
      scheduleHint: "设置备份路径、频率和保留数量，自动生成快照。",
      scheduleAction: "保存计划",
      saving: "保存中…",
      exportTitle: "导出快照",
      exportLabel: "导出到",
      exportPlaceholder: "~/Desktop/hippocamp-export.json",
      exportAction: "导出",
      exporting: "导出中…",
      importTitle: "导入快照",
      importLabel: "导入自",
      importPlaceholder: "~/Downloads/hippocamp-backup.json",
      importAction: "导入",
      importing: "导入中…",
      statusScheduleSuccess: "已更新备份计划。",
      statusScheduleError: "更新备份计划失败。",
      statusTriggerSuccess: "已备份至 {{path}}（{{records}} 条）。",
      statusTriggerError: "备份执行失败。",
      statusExportMissing: "请填写导出路径。",
      statusExportSuccess: "已导出快照：{{path}}。",
      statusExportError: "导出失败。",
      statusImportMissing: "请填写快照路径。",
      statusImportSuccess: "已从快照导入 {{count}} 条记忆。",
      statusImportError: "导入失败。"
    },
    results: {
      title: "检索结果",
      empty: "暂未有结果，可以先写入并召回。",
      noMatch: "当前筛选条件下无匹配结果。",
      loading: "记忆检索中…",
      score: "得分",
      metadata: "元数据",
      sourceTrace: "来源追踪",
      sourceUnknown: "暂无来源追踪信息。"
    },
    ingest: {
      timestamp: "采集时间",
      path: "文件路径",
      hash: "内容哈希"
    },
    status: {
      "remember.empty_text": "请输入要写入的内容。",
      "remember.error": "写入记忆失败，请查看控制台日志。",
      "remember.success": "已保存记忆：{{id}}。",
      "recall.empty_query": "请输入召回查询。",
      "recall.error": "召回记忆失败，请查看控制台日志。",
      "recall.none": "没有记忆与查询匹配。"
    }
  }
};

const I18nContext = createContext<I18nContextValue | null>(null);

function resolveKey(dict: TranslationDict, key: string): string | undefined {
  return key.split(".").reduce<string | TranslationDict | undefined>((acc, part) => {
    if (!acc) {
      return undefined;
    }
    if (typeof acc === "string") {
      return acc;
    }
    return acc[part];
  }, dict) as string | undefined;
}

function format(template: string, values?: Record<string, TranslationValue>): string {
  if (!values) {
    return template;
  }
  return template.replace(/\{\{(.*?)\}\}/g, (_, key) => {
    const trimmed = String(key).trim();
    const value = values[trimmed];
    return value === undefined ? "" : String(value);
  });
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
  }, []);

  const t = useCallback(
    (key: string, values?: Record<string, TranslationValue>) => {
      const dictionary = translations[locale];
      const resolved = resolveKey(dictionary, key);
      return resolved ? format(resolved, values) : key;
    },
    [locale]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      availableLocales: Object.keys(translations) as Locale[],
      setLocale,
      t
    }),
    [locale, setLocale, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}
