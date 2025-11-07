"use client"
import IconNewChat from "./icons/icon-new-chat"
import type React from "react"
import IconSettings from "./icons/icon-settings"
import { useState } from "react"

const mockMemories = [
  {
    id: "1",
    title: "关于量子计算的讨论",
    summary: "量子计算利用量子力学原理进行计算，与传统计算机有本质区别",
    tags: ["量子计算", "物理"],
    timestamp: "2小时前",
  },
  {
    id: "2",
    title: "TypeScript 最佳实践",
    summary: "在大型项目中使用 TypeScript 的关键要点是建立良好的类型系统",
    tags: ["编程", "TypeScript"],
    timestamp: "1天前",
  },
  {
    id: "3",
    title: "设计系统的构建",
    summary: "一个好的设计系统应该包含颜色、字体、间距、组件等基础元素",
    tags: ["设计", "UI/UX"],
    timestamp: "2天前",
  },
  {
    id: "4",
    title: "机器学习模型优化",
    summary: "优化机器学习模型需要关注数据质量、特征工程和超参数调整",
    tags: ["AI", "机器学习"],
    timestamp: "3天前",
  },
]

const workspaces = ["work", "learning", "personal"]
const workspaceNames = { work: "工作", learning: "学习", personal: "个人项目" }

interface SidebarProps {
  selectedMemory: string | null
  onSelectMemory: (id: string) => void
  onWriteClick: () => void
  onSettingsClick: () => void
  workspace: string
  onWorkspaceChange: (ws: string) => void
}

export default function Sidebar({
  selectedMemory,
  onSelectMemory,
  onWriteClick,
  onSettingsClick,
  workspace,
  onWorkspaceChange,
}: SidebarProps) {
  const [ripples, setRipples] = useState<Array<{ id: string; x: number; y: number }>>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleRipple = (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget
    const rect = button.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const id = Math.random().toString()

    setRipples((prev) => [...prev, { id, x, y }])
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id))
    }, 600)
  }

  const filteredMemories = mockMemories.filter(
    (m) =>
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.summary.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleDeleteMemory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setDeletingId(id)
    setTimeout(() => {
      setDeletingId(null)
    }, 300)
  }

  return (
    <div className="w-64 glass-dark border-r border-white/10 flex flex-col overflow-hidden relative group">
      <div className="absolute -right-1 top-0 bottom-0 w-1 breathing-glow opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Header */}
      <div className="p-4 border-b border-white/10 space-y-3">
        <div className="relative">
          <button
            onClick={() => setShowWorkspaceMenu(!showWorkspaceMenu)}
            className="w-full flex items-center justify-between px-3 py-2 glass rounded-lg hover:bg-white/15 transition-colors text-sm font-medium text-foreground"
          >
            <span>{workspaceNames[workspace as keyof typeof workspaceNames]}</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </button>

          {showWorkspaceMenu && (
            <div className="absolute top-full left-0 right-0 mt-2 rounded-lg overflow-hidden border border-white/20 z-50 backdrop-blur-xl bg-black/50 shadow-2xl">
              {workspaces.map((ws) => (
                <button
                  key={ws}
                  onClick={() => {
                    onWorkspaceChange(ws)
                    setShowWorkspaceMenu(false)
                  }}
                  className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                    workspace === ws ? "bg-accent/20 text-accent" : "hover:bg-white/10 text-foreground"
                  }`}
                >
                  {workspaceNames[ws as keyof typeof workspaceNames]}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => {
            handleRipple({} as React.MouseEvent<HTMLButtonElement>)
            onWriteClick()
          }}
          className="w-full flex items-center justify-center gap-2 py-2 px-4 glass rounded-lg hover:bg-white/15 transition-colors group relative overflow-hidden"
        >
          {ripples.map((ripple) => (
            <div
              key={ripple.id}
              className="absolute bg-accent/40 rounded-full pointer-events-none"
              style={{
                left: ripple.x,
                top: ripple.y,
                width: "20px",
                height: "20px",
                animation: "ripple 0.6s ease-out",
                transform: "translate(-50%, -50%)",
              }}
            />
          ))}
          <IconNewChat className="w-5 h-5 text-accent group-hover:text-accent/80 transition-colors" />
          <span className="text-sm font-medium">写入记忆</span>
        </button>
      </div>

      <div className="px-4 py-3 border-b border-white/10">
        <input
          type="text"
          placeholder="快速搜索..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-3 py-2 glass rounded-lg text-sm bg-white/5 border-white/10 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-accent"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        <div className="flex items-center gap-2 px-2 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          <IconNewChat className="w-4 h-4" />
          记忆流
        </div>
        {filteredMemories.map((memory, index) => (
          <div
            key={memory.id}
            className="group/memory relative"
            style={{
              animation: `slide-up-fade 0.5s ease-out ${index * 0.05}s forwards`,
            }}
          >
            <button
              onClick={() => onSelectMemory(memory.id)}
              className={`w-full text-left p-3 rounded-lg text-sm transition-all duration-300 list-item-hover pr-10 ${
                selectedMemory === memory.id
                  ? "glass bg-accent/10 text-accent border border-accent/30"
                  : "hover:glass text-foreground/70 hover:text-foreground border border-transparent"
              }`}
            >
              <div className="font-semibold truncate">{memory.title}</div>
              <div className="text-xs text-muted-foreground truncate mt-1">{memory.summary}</div>
              <div className="flex gap-1 mt-2 flex-wrap">
                {memory.tags.slice(0, 2).map((tag) => (
                  <span key={tag} className="text-xs px-2 py-1 bg-accent/20 text-accent rounded">
                    {tag}
                  </span>
                ))}
                {memory.tags.length > 2 && (
                  <span className="text-xs px-2 py-1 text-muted-foreground">+{memory.tags.length - 2}</span>
                )}
              </div>
              <div className="text-xs text-muted-foreground mt-2">{memory.timestamp}</div>
            </button>

            <button
              onClick={(e) => handleDeleteMemory(memory.id, e)}
              className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover/memory:opacity-100 transition-opacity duration-200 p-1 hover:bg-destructive/20 rounded-md"
              title="删除记忆"
            >
              <svg className="w-4 h-4 text-destructive" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
              </svg>
            </button>

            {deletingId === memory.id && (
              <div className="absolute inset-0 rounded-lg bg-destructive/20 backdrop-blur-sm animate-pulse pointer-events-none" />
            )}
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={onSettingsClick}
          className="w-full flex items-center justify-center px-4 py-2 glass rounded-lg hover:bg-white/15 transition-colors group relative overflow-hidden"
        >
          <IconSettings className="w-5 h-5 text-accent group-hover:text-accent/80 transition-colors" />
          <span className="text-sm">设置</span>
        </button>
      </div>
    </div>
  )
}
