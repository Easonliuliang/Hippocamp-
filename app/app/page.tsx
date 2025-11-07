"use client"

import { useState, useEffect, useRef } from "react"
import Sidebar from "@/components/sidebar"
import MemoryWorkspace from "@/components/memory-workspace"
import MemoryPanel from "@/components/memory-panel"
import SettingsModal from "@/components/settings-modal"

export default function Home() {
  const [selectedMemory, setSelectedMemory] = useState<string | null>(null)
  const [mode, setMode] = useState<"recall" | "write" | "details">("recall")
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [showSettings, setShowSettings] = useState(false)
  const [workspace, setWorkspace] = useState("work")
  const [filters, setFilters] = useState<{ dateRange: string; tags: string[] }>({
    dateRange: "all",
    tags: [],
  })
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + N: 新建记忆
      if ((e.metaKey || e.ctrlKey) && e.key === "n") {
        e.preventDefault()
        setMode("write")
      }
      // Cmd/Ctrl + K: 打开搜索（召回模式）
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setMode("recall")
      }
      // Cmd/Ctrl + ,: 打开设置
      if ((e.metaKey || e.ctrlKey) && e.key === ",") {
        e.preventDefault()
        setShowSettings(true)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect()
        setMousePos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        })
      }
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  return (
    <div
      ref={containerRef}
      className="flex h-screen bg-background overflow-hidden relative"
      style={{
        backgroundImage: `radial-gradient(350px at ${mousePos.x}px ${mousePos.y}px, rgba(0, 212, 255, 0.03), transparent 70%)`,
      }}
    >
      <Sidebar
        selectedMemory={selectedMemory}
        onSelectMemory={setSelectedMemory}
        onWriteClick={() => setMode("write")}
        onSettingsClick={() => setShowSettings(true)}
        workspace={workspace}
        onWorkspaceChange={setWorkspace}
      />

      <MemoryWorkspace mode={mode} onModeChange={setMode} selectedMemory={selectedMemory} workspace={workspace} />

      <MemoryPanel filters={filters} onFiltersChange={setFilters} workspace={workspace} />

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  )
}
