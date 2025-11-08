import { X } from "lucide-react";
import { useId, useRef } from "react";
import type { RecallResultWithTrace } from "../types";
import { cn } from "../../../utils/cn";
import { useFocusTrap } from "../../../hooks/useFocusTrap";
import { Button } from "../../../components/ui/button";
import { WriteMemoryIcon } from "../../../components/icons/figma";

interface SidebarProps {
  items: RecallResultWithTrace[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onWrite: () => void;
  variant?: "desktop" | "overlay";
  onClose?: () => void;
  className?: string;
}

export function Sidebar({
  items,
  selectedId,
  onSelect,
  onWrite,
  variant = "desktop",
  onClose,
  className
}: SidebarProps) {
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
          ? "hidden h-full w-[20rem] flex-col border-r border-surface-stroke/60 bg-bg-glass/80 backdrop-blur-3xl lg:flex"
          : "flex h-full w-[min(22rem,90vw)] flex-col border border-surface-stroke bg-bg-glass/95 shadow-panel backdrop-blur-3xl",
        className
      )}
      role={variant === "overlay" ? "dialog" : "complementary"}
      aria-modal={variant === "overlay" ? "true" : undefined}
      aria-labelledby={variant === "overlay" ? titleId : undefined}
      aria-describedby={variant === "overlay" ? descriptionId : undefined}
      tabIndex={variant === "overlay" ? -1 : undefined}
    >
      <div className="px-6 pb-4 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-text-muted/70">Memory</p>
            <h2 id={titleId} className="mt-2 font-display text-lg text-text-primary">
              记忆流
            </h2>
          </div>
          {variant === "overlay" ? (
            <button
              type="button"
              aria-label="关闭记忆流抽屉"
              onClick={onClose}
              ref={closeButtonRef}
              className="rounded-full border border-surface-stroke/60 bg-surface-card/80 p-2 text-text-primary transition hover:border-brand-primary/60 hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-soft"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <span className="rounded-full border border-brand-soft bg-brand-soft px-3 py-1 text-xs font-medium text-brand-primary">
              Beta
            </span>
          )}
        </div>
        <p id={descriptionId} className="mt-3 text-sm text-text-muted">
          浏览最近召回的结果，或写入全新的记忆片段。
        </p>
        <Button
          variant="neon"
          size="lg"
          className="mt-5 w-full"
          onClick={onWrite}
          type="button"
        >
          <WriteMemoryIcon className="h-5 w-5 text-black" />
          <span className="ml-2">写入记忆</span>
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-6">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-surface-stroke/60 bg-surface-card/70 p-4 text-xs text-text-muted">
            当前还没有召回结果，输入线索开始检索吧。
          </p>
        ) : (
          <ul className="space-y-3">
            {items.map((item, index) => {
              const isActive = item.id === selectedId;
              const excerptId = `sidebar-memory-${index}-excerpt`;
              const metadataId = `sidebar-memory-${index}-metadata`;
              const metadataEntries = Object.entries(item.metadata ?? {}).filter(
                ([key]) => key !== "excerpt"
              );
              const metadataPreview = metadataEntries.slice(0, 3);
              const hasMetadata = metadataPreview.length > 0;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(item.id)}
                    className={cn(
                      "w-full rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-soft",
                      isActive
                        ? "border-brand-primary/60 bg-surface-cardStrong shadow-glowBlue"
                        : "border-surface-stroke/60 bg-surface-card/80 hover:border-brand-primary/60 hover:shadow-glowBlue"
                    )}
                    aria-pressed={isActive}
                    aria-describedby={hasMetadata ? `${excerptId} ${metadataId}` : excerptId}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h3 className="line-clamp-1 text-sm font-semibold text-text-primary">
                          {item.text}
                        </h3>
                        <p id={excerptId} className="mt-1 line-clamp-2 text-xs text-text-muted">
                          {item.metadata?.excerpt ?? "暂无摘要"}
                        </p>
                        {hasMetadata ? (
                          <div
                            id={metadataId}
                            className="mt-3 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.18em] text-text-muted/80"
                          >
                            {metadataPreview.map(([key, value]) => (
                              <span
                                key={key}
                                className="rounded-full border border-surface-stroke/60 bg-surface-card px-2 py-1"
                              >
                                {key}: {String(value).slice(0, 18)}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                      <span className="rounded-full bg-brand-soft/50 px-2 py-1 text-[10px] font-medium text-brand-primary">
                        {item.score.toFixed(2)}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
