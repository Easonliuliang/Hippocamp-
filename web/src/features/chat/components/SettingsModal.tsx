import { useEffect, useMemo, useRef, useState } from "react";
import { SettingsIcon } from "../../../components/icons/figma";
import { useFocusTrap } from "../../../hooks/useFocusTrap";
import type { ObserverStatus } from "../../../hooks/useObserver";
import type { BackupStatus } from "../../../hooks/useBackups";
import { cn } from "../../../utils/cn";

type SettingsTab = "ai" | "observer" | "backup" | "appearance" | "shortcuts";

interface SettingsModalProps {
  onClose: () => void;
  observerStatus: ObserverStatus | null;
  backupStatus: BackupStatus | null;
}

interface StoredSettings {
  aiModel: string;
  apiKey: string;
  systemPrompt: string;
  observerPath: string;
  autoBackup: boolean;
  backupFrequency: "hourly" | "daily" | "weekly";
  theme: "dark" | "light" | "auto";
  fontSize: number;
}

const DEFAULT_SETTINGS: StoredSettings = {
  aiModel: "gpt-4",
  apiKey: "",
  systemPrompt: "你是一个值得信赖、语气温和的知识助理，擅长总结和归纳。",
  observerPath: "~/Documents/Notes",
  autoBackup: true,
  backupFrequency: "daily",
  theme: "dark",
  fontSize: 14
};

const TABS: Array<{ id: SettingsTab; label: string }> = [
  { id: "ai", label: "AI 设置" },
  { id: "observer", label: "观察器管理" },
  { id: "backup", label: "备份管理" },
  { id: "appearance", label: "外观" },
  { id: "shortcuts", label: "快捷键" }
];

export function SettingsModal({ onClose, observerStatus, backupStatus }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("ai");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [settings, setSettings] = useState<StoredSettings>(() => {
    try {
      const raw = window.localStorage.getItem("hippocamp:settings");
      if (!raw) {
        return DEFAULT_SETTINGS;
      }
      const parsed = JSON.parse(raw) as Partial<StoredSettings>;
      return { ...DEFAULT_SETTINGS, ...parsed };
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  useFocusTrap(containerRef, {
    active: true,
    onEscape: onClose
  });

  useEffect(() => {
    window.localStorage.setItem("hippocamp:settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const observerSummary = useMemo(() => {
    if (!observerStatus) {
      return "尚未取得观察器状态";
    }
    if (observerStatus.active) {
      return `运行中 · 监控目录 ${observerStatus.watching.length} 个`;
    }
    return "已暂停 · 点击设置重新激活";
  }, [observerStatus]);

  const backupSummary = useMemo(() => {
    if (!backupStatus) {
      return "自动备份未启用";
    }
    return `目录 ${backupStatus.directory} · 每 ${
      Math.round(backupStatus.interval_secs / 60) || 1
    } 分钟备份一次`;
  }, [backupStatus]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(event) => {
        if (event.currentTarget === event.target) {
          onClose();
        }
      }}
    >
      <div
        ref={containerRef}
        className="glass-dark relative flex h-[min(90vh,720px)] w-[min(960px,92vw)] flex-col overflow-hidden rounded-3xl border border-white/12 shadow-panel"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-brand-primary/15 via-transparent to-transparent" />

        <header className="relative flex items-center justify-between border-b border-white/10 px-8 py-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-brand-primary/40 bg-brand-primary/15 text-brand-primary">
              <SettingsIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 id="settings-modal-title" className="font-display text-2xl text-text-primary">
                系统设置
              </h2>
              <p className="text-sm text-text-secondary">调校模型参数、观察器与外观体验。</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-text-secondary transition hover:border-white/30 hover:bg-white/20 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2"
          >
            关闭
          </button>
        </header>

        <div className="relative flex flex-1 overflow-hidden">
          <nav className="border-r border-white/10 bg-black/20 px-4 py-6">
            <ul className="space-y-2 text-sm text-text-secondary">
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <li key={tab.id}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "w-full rounded-2xl px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2",
                        active
                          ? "border border-brand-primary/40 bg-brand-primary/15 text-brand-primary shadow-[0_18px_42px_rgba(82,174,255,0.2)]"
                          : "border border-transparent hover:border-white/15 hover:bg-white/5"
                      )}
                      aria-current={active ? "page" : undefined}
                    >
                      {tab.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <section className="flex-1 overflow-y-auto px-8 py-6">
            {activeTab === "ai" ? (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-text-primary">AI 模型配置</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-text-muted">
                      模型
                    </span>
                    <select
                      value={settings.aiModel}
                      onChange={(event) =>
                        setSettings((prev) => ({ ...prev, aiModel: event.target.value }))
                      }
                      className="glass-input w-full appearance-none text-sm text-text-primary"
                    >
                      <option value="gpt-4">GPT-4</option>
                      <option value="gpt-4.1">GPT-4.1</option>
                      <option value="claude-3-opus">Claude 3 Opus</option>
                    </select>
                  </label>
                  <label className="space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-text-muted">
                      API Key
                    </span>
                    <input
                      type="password"
                      value={settings.apiKey}
                      onChange={(event) =>
                        setSettings((prev) => ({ ...prev, apiKey: event.target.value }))
                      }
                      placeholder="sk-************************"
                      className="glass-input w-full text-sm text-text-primary placeholder:text-text-muted"
                    />
                  </label>
                </div>
                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-text-muted">
                    System Prompt
                  </span>
                  <textarea
                    value={settings.systemPrompt}
                    onChange={(event) =>
                      setSettings((prev) => ({ ...prev, systemPrompt: event.target.value }))
                    }
                    rows={5}
                    className="glass-input w-full resize-none text-sm leading-relaxed text-text-secondary placeholder:text-text-muted"
                  />
                </label>
              </div>
            ) : null}

            {activeTab === "observer" ? (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-text-primary">观察器管理</h3>
                <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-text-secondary">
                  {observerSummary}
                </p>
                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-text-muted">
                    监视目录
                  </span>
                  <input
                    type="text"
                    value={settings.observerPath}
                    onChange={(event) =>
                      setSettings((prev) => ({ ...prev, observerPath: event.target.value }))
                    }
                    placeholder="~/Documents/Notes"
                    className="glass-input w-full text-sm text-text-primary placeholder:text-text-muted"
                  />
                </label>
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-text-secondary">
                  支持格式：Markdown、文本、JSON；如需扩展，请在仓库 `docs/observer.md` 中添加配置。
                </div>
              </div>
            ) : null}

            {activeTab === "backup" ? (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-text-primary">备份管理</h3>
                <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-text-secondary">
                  {backupSummary}
                </p>
                <label className="flex items-center gap-3 text-sm text-text-secondary">
                  <input
                    type="checkbox"
                    checked={settings.autoBackup}
                    onChange={(event) =>
                      setSettings((prev) => ({ ...prev, autoBackup: event.target.checked }))
                    }
                    className="h-4 w-4 accent-brand-primary"
                  />
                  启用自动备份
                </label>
                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-text-muted">
                    备份频率
                  </span>
                  <select
                    value={settings.backupFrequency}
                    onChange={(event) =>
                      setSettings((prev) => ({
                        ...prev,
                        backupFrequency: event.target.value as StoredSettings["backupFrequency"]
                      }))
                    }
                    className="glass-input w-full appearance-none text-sm text-text-primary"
                  >
                    <option value="hourly">每小时</option>
                    <option value="daily">每天</option>
                    <option value="weekly">每周</option>
                  </select>
                </label>
                <button
                  type="button"
                  className="w-full rounded-full border border-brand-primary/40 bg-brand-primary/15 px-4 py-2 text-sm font-semibold text-brand-primary transition hover:bg-brand-primary/25"
                >
                  立即执行备份
                </button>
              </div>
            ) : null}

            {activeTab === "appearance" ? (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-text-primary">外观设置</h3>
                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-text-muted">
                    主题
                  </span>
                  <select
                    value={settings.theme}
                    onChange={(event) =>
                      setSettings((prev) => ({ ...prev, theme: event.target.value as StoredSettings["theme"] }))
                    }
                    className="glass-input w-full appearance-none text-sm text-text-primary"
                  >
                    <option value="dark">深色优先</option>
                    <option value="light">浅色优先</option>
                    <option value="auto">跟随系统</option>
                  </select>
                </label>
                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-text-muted">
                    字号
                  </span>
                  <input
                    type="range"
                    min={12}
                    max={20}
                    value={settings.fontSize}
                    onChange={(event) =>
                      setSettings((prev) => ({ ...prev, fontSize: Number(event.target.value) }))
                    }
                    className="magnetic-slider h-2 w-full cursor-pointer appearance-none rounded-full bg-white/20"
                  />
                  <span className="text-xs text-text-muted">{settings.fontSize}px</span>
                </label>
              </div>
            ) : null}

            {activeTab === "shortcuts" ? (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-text-primary">快捷键</h3>
                <ul className="space-y-3 text-sm text-text-secondary">
                  <li className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                    <span>召回记忆</span>
                    <kbd className="rounded-lg border border-white/15 bg-black/30 px-2 py-1 text-xs">
                      ⌘ / Ctrl + K
                    </kbd>
                  </li>
                  <li className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                    <span>写入记忆</span>
                    <kbd className="rounded-lg border border-white/15 bg-black/30 px-2 py-1 text-xs">
                      ⌘ / Ctrl + N
                    </kbd>
                  </li>
                  <li className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                    <span>打开设置</span>
                    <kbd className="rounded-lg border border-white/15 bg-black/30 px-2 py-1 text-xs">
                      ⌘ / Ctrl + ,
                    </kbd>
                  </li>
                </ul>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}

export default SettingsModal;
