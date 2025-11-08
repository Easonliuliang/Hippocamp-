import { PanelLeftOpen, PanelRightOpen } from "lucide-react";
import { type MouseEventHandler, type ReactNode } from "react";
import { cn } from "../../../utils/cn";
import { LogoMark } from "../../../components/icons/LogoMark";
import { SettingsIcon } from "../../../components/icons/figma";

interface ChatHeaderProps {
  title: string;
  subtitle: string;
  recallCount: number;
  isSyncing: boolean;
  model?: string;
  onToggleSidebar?: () => void;
  onTogglePanel?: () => void;
  onOpenSettings?: () => void;
}

export function ChatHeader({
  title,
  subtitle,
  recallCount,
  isSyncing,
  model,
  onToggleSidebar,
  onTogglePanel,
  onOpenSettings
}: ChatHeaderProps) {
  return (
    <header className="rounded-2xl border border-[#1b2331] bg-[#0f141d] px-6 py-5 text-text-primary">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#101b2b] text-brand-primary">
            <LogoMark size={26} />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#7b8a9f]">Hippocamp</p>
            <h1 className="mt-1 text-[1.55rem] font-semibold leading-tight">{title}</h1>
            <p className="mt-1 max-w-2xl text-sm text-text-secondary">{subtitle}</p>
          </div>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {model ? <Pill label={`模型 ${model}`} /> : null}
          <Pill label={`${recallCount} 次召回`} />
          <StatusBadge isSyncing={isSyncing} />
          <Pill label="更新 …" variant="muted" />
          <HeaderIconButton onClick={onOpenSettings} ariaLabel="打开系统设置">
            <SettingsIcon className="h-4 w-4" />
          </HeaderIconButton>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4 lg:hidden">
        <div className="flex items-center gap-2">
          {onOpenSettings ? (
            <HeaderIconButton size="sm" onClick={onOpenSettings} ariaLabel="打开系统设置">
              <SettingsIcon className="h-4 w-4" />
            </HeaderIconButton>
          ) : null}
          {onToggleSidebar ? (
            <HeaderIconButton size="sm" onClick={onToggleSidebar} ariaLabel="打开记忆流">
              <PanelLeftOpen className="h-4 w-4" />
            </HeaderIconButton>
          ) : null}
          {onTogglePanel ? (
            <HeaderIconButton size="sm" onClick={onTogglePanel} ariaLabel="打开洞察面板">
              <PanelRightOpen className="h-4 w-4" />
            </HeaderIconButton>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {model ? <Pill label={model} compact /> : null}
          <StatusBadge isSyncing={isSyncing} />
        </div>
      </div>
    </header>
  );
}

function StatusBadge({ isSyncing }: { isSyncing: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-[#1f2a39] bg-[#101926] px-4 py-2 text-sm text-brand-primary">
      <span
        className={cn(
          "h-2 w-2 rounded-full transition",
          isSyncing ? "animate-pulse bg-brand-primary" : "bg-text-muted/50"
        )}
      />
      {isSyncing ? "同步中…" : "空闲"}
    </div>
  );
}

function HeaderIconButton({
  onClick,
  ariaLabel,
  children,
  size = "lg"
}: {
  onClick?: MouseEventHandler<HTMLButtonElement>;
  ariaLabel: string;
  children: ReactNode;
  size?: "lg" | "sm";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        "group inline-flex items-center justify-center rounded-xl border border-[#1f2a39] bg-[#0f1725] text-text-secondary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f141d] hover:border-brand-strong hover:text-text-primary",
        size === "lg" ? "h-11 w-11" : "h-9 w-9"
      )}
    >
      {children}
    </button>
  );
}

function Pill({
  label,
  variant = "primary",
  compact = false
}: {
  label: string;
  variant?: "primary" | "muted";
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        "rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.25em]",
        compact && "px-3 py-1 text-[10px]",
        variant === "primary"
          ? "border-[#1f2a39] bg-[#101926] text-brand-primary"
          : "border-[#1f2a39] bg-[#0d121b] text-text-muted"
      )}
    >
      {label}
    </span>
  );
}
