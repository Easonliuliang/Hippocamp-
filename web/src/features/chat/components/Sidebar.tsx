import { useId, useMemo, useRef, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import type { RecallResultWithTrace } from "../types";
import { cn } from "../../../utils/cn";
import { useFocusTrap } from "../../../hooks/useFocusTrap";
import { SettingsIcon } from "../../../components/icons/figma";
import { WORKSPACES, type WorkspaceId } from "../constants";

interface SidebarProps {
  items: RecallResultWithTrace[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onWrite: () => void;
  workspace: WorkspaceId;
  onWorkspaceChange: (workspace: WorkspaceId) => void;
  variant?: "desktop" | "overlay";
  onClose?: () => void;
  onOpenSettings?: () => void;
  className?: string;
}

export function Sidebar({
  items,
  selectedId,
  onSelect,
  onWrite,
  workspace,
  onWorkspaceChange,
  variant = "desktop",
  onClose,
  onOpenSettings,
  className
}: SidebarProps) {
  const titleId = useId();
  const descriptionId = `${titleId}-description`;
  const containerRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [query, setQuery] = useState("");
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [ripples, setRipples] = useState<Array<{ id: string; x: number; y: number }>>([]);

  useFocusTrap(containerRef, {
    active: variant === "overlay",
    initialFocusRef: closeButtonRef,
    onEscape: onClose,
    returnFocus: true
  });

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return items;
    }
    return items.filter((item) => {
      const meta = Object.values(item.metadata ?? {})
        .join(" ")
        .toLowerCase();
      return item.text.toLowerCase().includes(normalized) || meta.includes(normalized);
    });
  }, [items, query]);

  const handleRipple = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setRipples((prev) => [...prev, { id, x, y }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((ripple) => ripple.id !== id));
    }, 600);
  };

  return (
    <aside
      ref={containerRef}
      className={cn(
        variant === "desktop"
          ? "hidden h-full w-[19rem] flex-col bg-transparent lg:flex"
          : "flex h-full w-[min(22rem,90vw)] flex-col bg-transparent",
        className
      )}
      role={variant === "overlay" ? "dialog" : "complementary"}
      aria-modal={variant === "overlay" ? "true" : undefined}
      aria-labelledby={variant === "overlay" ? titleId : undefined}
      aria-describedby={variant === "overlay" ? descriptionId : undefined}
      tabIndex={variant === "overlay" ? -1 : undefined}
    >
      <div className="glass-dark relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10">
        <header className="border-b border-white/10 px-5 pb-5 pt-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.32em] text-muted-foreground">Workspace</p>
              <div className="relative mt-3">
                <button
                  type="button"
                  className="glass-input flex w-full items-center justify-between rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-foreground hover:border-accent/40"
                  onClick={() => setWorkspaceMenuOpen((open) => !open)}
                  aria-expanded={workspaceMenuOpen}
                  aria-haspopup="listbox"
                >
                  {WORKSPACES.find((option) => option.id === workspace)?.label ?? "工作区"}
                  <span className="text-muted-foreground">⌄</span>
                </button>
                {workspaceMenuOpen ? (
                  <ul
                    className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-xl border border-white/10 bg-[#05080f] shadow-[0_18px_36px_rgba(2,4,8,0.55)]"
                    role="listbox"
                  >
                    {WORKSPACES.map((option) => (
                      <li key={option.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onWorkspaceChange(option.id);
                            setWorkspaceMenuOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center justify-between px-4 py-3 text-sm transition",
                            option.id === workspace
                              ? "bg-white/10 text-foreground"
                              : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                          )}
                          role="option"
                          aria-selected={option.id === workspace}
                        >
                          {option.label}
                          {option.id === workspace ? (
                            <span className="text-xs text-accent">当前</span>
                          ) : null}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
            {variant === "overlay" ? (
              <button
                type="button"
                aria-label="关闭侧栏"
                onClick={onClose}
                ref={closeButtonRef}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-muted-foreground transition hover:border-accent hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={(event) => {
                handleRipple(event);
                onWrite();
              }}
              className="relative overflow-hidden rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm font-semibold text-accent transition hover:bg-accent/15"
            >
              {ripples.map((ripple) => (
                <span
                  key={ripple.id}
                  className="absolute pointer-events-none rounded-full bg-accent/40"
                  style={{
                    left: ripple.x,
                    top: ripple.y,
                    width: 20,
                    height: 20,
                    transform: "translate(-50%, -50%)",
                    animation: "ripple 0.6s ease-out"
                  }}
                />
              ))}
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-accent/20 text-accent">
                <Plus className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="ml-2">写入记忆</span>
            </button>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="快速搜索..."
                className="glass-input w-full pl-10"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-accent/40 bg-accent/20 text-accent">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              记忆流
            </div>
            <span className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
              共 {items.length} 条
            </span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {filteredItems.length === 0 ? (
            <div className="glass-card flex h-full items-center justify-center px-4 text-sm text-muted-foreground">
              暂无匹配记忆，换个关键词试试。
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredItems.map((item, index) => {
                const isActive = item.id === selectedId;
                const tags = normalizeTags(item.metadata?.tags);
                const timestampLabel = formatTimestampLabel(item.metadata?.timestamp);

                return (
                  <li key={item.id} style={{ animation: `slide-up-fade 0.4s ease-out ${index * 0.05}s forwards` }}>
                    <button
                      type="button"
                      onClick={() => onSelect(item.id)}
                      className={cn(
                        "list-item-hover w-full rounded-2xl border px-4 py-4 text-left transition",
                        isActive
                          ? "border-accent/40 bg-accent/10 text-foreground"
                          : "border-transparent bg-white/5 text-muted-foreground hover:border-accent/30 hover:text-foreground"
                      )}
                      aria-pressed={isActive}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <h3 className="text-sm font-semibold leading-6">{item.text}</h3>
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {item.metadata?.excerpt ?? "暂无摘要"}
                          </p>
                        </div>
                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">
                          {item.score.toFixed(2)}
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="rounded-full bg-accent/15 px-3 py-1 text-[11px] font-medium text-accent">
                            {tag}
                          </span>
                        ))}
                        {timestampLabel ? (
                          <span className="ml-auto text-[11px] text-muted-foreground">{timestampLabel}</span>
                        ) : null}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <footer className="border-t border-white/10 px-5 py-4">
          <button
            type="button"
            onClick={onOpenSettings ?? onWrite}
            className="glass-input flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-transparent text-xs font-semibold uppercase tracking-[0.28em] text-foreground hover:border-accent"
          >
            <SettingsIcon className="h-4 w-4 text-accent" />
            设置
          </button>
        </footer>
      </div>
    </aside>
  );
}

function normalizeTags(raw: unknown): string[] {
  if (!raw) {
    return [];
  }
  if (Array.isArray(raw)) {
    return raw.map((value) => String(value)).filter(Boolean);
  }
  if (typeof raw === "string") {
    return raw
      .split(/[,，]/)
      .map((segment) => segment.trim())
      .filter(Boolean);
  }
  return [];
}

function formatTimestampLabel(raw: unknown): string | null {
  if (!raw) {
    return null;
  }
  const numeric = Number(raw);
  if (!Number.isNaN(numeric)) {
    const delta = Date.now() - numeric;
    const minutes = Math.round(delta / 60000);
    if (minutes < 60) return `${minutes} 分钟前`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours} 小时前`;
    const days = Math.round(hours / 24);
    return `${days} 天前`;
  }
  if (typeof raw === "string") {
    return raw;
  }
  return null;
}
