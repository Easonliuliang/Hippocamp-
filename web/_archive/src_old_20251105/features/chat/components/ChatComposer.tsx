import { cva } from "class-variance-authority";
import { cn } from "../../../utils/cn";
import type { ChatMode } from "../types";

interface ChatComposerProps {
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  text: string;
  metadata: string;
  onTextChange: (value: string) => void;
  onMetadataChange: (value: string) => void;
  onSubmit: () => void;
  isBusy: boolean;
  topK: number;
  onTopKChange: (value: number) => void;
}

const modeButton = cva(
  "rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-soft",
  {
    variants: {
      active: {
        true: "border border-brand-primary/60 bg-brand-soft text-brand-primary shadow-glowBlue",
        false: "text-text-muted hover:text-text-primary"
      }
    },
    defaultVariants: {
      active: false
    }
  }
);

export function ChatComposer({
  mode,
  onModeChange,
  text,
  metadata,
  onTextChange,
  onMetadataChange,
  onSubmit,
  isBusy,
  topK,
  onTopKChange
}: ChatComposerProps) {
  const canSubmit = text.trim().length > 0 && !isBusy;

  return (
    <footer className="border-t border-surface-stroke/60 bg-bg-glass/80 px-4 py-5 backdrop-blur-3xl">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2 rounded-full border border-surface-stroke/80 bg-surface-card/60 p-1">
            <button
              type="button"
              className={cn(modeButton({ active: mode === "recall" }))}
              onClick={() => onModeChange("recall")}
              aria-pressed={mode === "recall"}
            >
              召回
            </button>
            <button
              type="button"
              className={cn(modeButton({ active: mode === "write" }))}
              onClick={() => onModeChange("write")}
              aria-pressed={mode === "write"}
            >
              写入记忆
            </button>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-surface-stroke/80 bg-surface-card/80 px-4 py-2 text-xs text-text-muted">
            <span className="font-semibold uppercase tracking-[0.24em]">Top-K</span>
            <input
              type="number"
              aria-label="召回数量 Top-K"
              min={1}
              max={20}
              value={topK}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (Number.isNaN(value) || value <= 0) {
                  return;
                }
                onTopKChange(value);
              }}
              className="w-16 rounded-full border border-surface-stroke bg-bg-soft px-3 py-1 text-right text-xs text-text-primary outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-soft"
            />
          </div>
        </div>

        <div className="rounded-3xl border border-surface-stroke/80 bg-surface-card/80 p-4 shadow-panel">
          <label className="sr-only" htmlFor="composer-text">
            {mode === "recall" ? "召回描述" : "记忆正文"}
          </label>
          <textarea
            id="composer-text"
            value={text}
            onChange={(event) => onTextChange(event.target.value)}
            placeholder={
              mode === "recall"
                ? "想起一段记忆？描述提示，让我帮你检索……"
                : "将要保存的记忆片段写下来，并附带 JSON metadata（可选）"
            }
            rows={mode === "recall" ? 4 : 6}
            className="w-full resize-none rounded-2xl border border-surface-stroke bg-bg-soft/70 px-4 py-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-soft"
          />

          {mode === "write" ? (
            <textarea
              value={metadata}
              onChange={(event) => onMetadataChange(event.target.value)}
              placeholder='metadata (例如 {"source":"notion","tags":["project"]})'
              rows={3}
              className="mt-3 w-full resize-none rounded-2xl border border-surface-stroke bg-bg-soft/60 px-4 py-3 text-xs text-text-secondary outline-none placeholder:text-text-muted focus:border-brand-primary focus:ring-1 focus:ring-brand-soft"
            />
          ) : null}

          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-text-muted/80">
              <span>Shift + Enter 换行</span>
              <span>Enter 发送</span>
            </div>
            <button
              type="button"
              onClick={onSubmit}
              disabled={!canSubmit}
              aria-busy={isBusy}
              className={cn(
                "flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition",
                canSubmit
                  ? "border border-brand-primary/60 bg-brand-primary text-bg-base hover:bg-brand-strong"
                  : "cursor-not-allowed border border-surface-stroke/60 bg-transparent text-text-muted"
              )}
            >
              {isBusy ? "处理中…" : mode === "recall" ? "检索记忆" : "写入记忆"}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
