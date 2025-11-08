"use client"
import RecallMode from "./modes/recall-mode"
import WriteMode from "./modes/write-mode"
import DetailsMode from "./modes/details-mode"

interface MemoryWorkspaceProps {
  mode: "recall" | "write" | "details"
  onModeChange: (mode: "recall" | "write" | "details") => void
  selectedMemory: string | null
  workspace: string
}

export default function MemoryWorkspace({ mode, onModeChange, selectedMemory, workspace }: MemoryWorkspaceProps) {
  return (
    <div className="flex-1 flex flex-col glass-dark border-r border-white/10 overflow-hidden">
      <div className="h-16 border-b border-white/10 flex items-center px-6 gap-4 slide-up-fade">
        <ModeTab label="召回" active={mode === "recall"} onClick={() => onModeChange("recall")} />
        <ModeTab label="写入" active={mode === "write"} onClick={() => onModeChange("write")} />
        <ModeTab
          label="详情"
          active={mode === "details"}
          onClick={() => onModeChange("details")}
          disabled={!selectedMemory}
        />
      </div>

      <div className="flex-1 overflow-hidden">
        {mode === "recall" && <RecallMode workspace={workspace} />}
        {mode === "write" && <WriteMode workspace={workspace} />}
        {mode === "details" && selectedMemory && <DetailsMode memoryId={selectedMemory} />}
      </div>
    </div>
  )
}

function ModeTab({
  label,
  active,
  onClick,
  disabled,
}: {
  label: string
  active: boolean
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2 text-sm font-medium transition-all duration-300 ${
        active
          ? "text-accent border-b-2 border-accent"
          : disabled
            ? "text-muted-foreground cursor-not-allowed opacity-50"
            : "text-muted-foreground hover:text-foreground border-b-2 border-transparent"
      }`}
    >
      {label}
    </button>
  )
}
