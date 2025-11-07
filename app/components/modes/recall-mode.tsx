"use client"

import { useState } from "react"
import IconNewChat from "../icons/icon-new-chat"

interface RecallModeProps {
  workspace: string
}

const mockSearchResults = [
  {
    id: "1",
    title: "关于量子计算的讨论",
    summary: "量子计算利用量子力学原理进行计算，与传统计算机有本质区别",
    tags: ["量子计算", "物理"],
    relevance: 95,
    source: "MIT Course",
  },
  {
    id: "2",
    title: "TypeScript 最佳实践",
    summary: "在大型项目中使用 TypeScript 的关键要点是建立良好的类型系统",
    tags: ["编程", "TypeScript"],
    relevance: 87,
    source: "个人笔记",
  },
]

export default function RecallMode({ workspace }: RecallModeProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [showResults, setShowResults] = useState(false)
  const [viewMode, setViewMode] = useState<"list" | "card" | "graph">("list")

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Search Input */}
      <div className="p-6 border-b border-white/10 slide-up-fade space-y-3">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="通过关键词或语义召回记忆..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setShowResults(true)}
            onBlur={() => !searchQuery && setShowResults(false)}
            className="flex-1 px-4 py-3 glass-input text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/50"
          />
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-2 rounded-lg transition-colors ${
                viewMode === "list" ? "glass bg-accent/20 text-accent" : "glass hover:bg-white/10"
              }`}
              title="列表视图"
            >
              ≡
            </button>
            <button
              onClick={() => setViewMode("card")}
              className={`px-3 py-2 rounded-lg transition-colors ${
                viewMode === "card" ? "glass bg-accent/20 text-accent" : "glass hover:bg-white/10"
              }`}
              title="卡片视图"
            >
              ◧
            </button>
            <button
              onClick={() => setViewMode("graph")}
              className={`px-3 py-2 rounded-lg transition-colors ${
                viewMode === "graph" ? "glass bg-accent/20 text-accent" : "glass hover:bg-white/10"
              }`}
              title="关系图谱"
            >
              ⊙
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {!showResults || !searchQuery ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 slide-up-fade">
            <div className="w-16 h-16 glass rounded-full flex items-center justify-center">
              <IconNewChat className="w-8 h-8 text-accent" />
            </div>
            <div className="text-center space-y-2">
              <p className="text-foreground font-medium">开始回忆</p>
              <p className="text-muted-foreground text-sm">输入关键词搜索你的记忆库... (工作区: {workspace})</p>
              <p className="text-xs text-muted-foreground mt-2">快捷键: Cmd+K</p>
            </div>
          </div>
        ) : viewMode === "list" ? (
          <div className="space-y-3">
            {mockSearchResults.map((result, index) => (
              <button
                key={result.id}
                className="w-full text-left glass-card p-4 hover:bg-white/10 hover:border-accent/30 transition-all cursor-pointer slide-up-fade-1 group"
                style={{
                  animation: `slide-up-fade 0.5s ease-out ${index * 0.05}s forwards`,
                }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground group-hover:text-accent transition-colors">
                      {result.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">{result.summary}</p>
                    <div className="flex gap-2 mt-3 flex-wrap items-center">
                      {result.tags.map((tag) => (
                        <span key={tag} className="text-xs px-2 py-1 bg-accent/20 text-accent rounded">
                          {tag}
                        </span>
                      ))}
                      {result.source && <span className="text-xs text-muted-foreground ml-auto">{result.source}</span>}
                    </div>
                  </div>
                  <div className="text-sm font-medium text-accent whitespace-nowrap">{result.relevance}%</div>
                </div>
              </button>
            ))}
          </div>
        ) : viewMode === "card" ? (
          <div className="grid grid-cols-2 gap-4">
            {mockSearchResults.map((result, index) => (
              <div
                key={result.id}
                className="glass-card p-4 hover:border-accent/30 transition-all cursor-pointer"
                style={{
                  animation: `slide-up-fade 0.5s ease-out ${index * 0.05}s forwards`,
                }}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-medium text-foreground text-sm">{result.title}</h3>
                  <span className="text-xs font-medium text-accent">{result.relevance}%</span>
                </div>
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{result.summary}</p>
                <div className="flex gap-1 flex-wrap">
                  {result.tags.map((tag) => (
                    <span key={tag} className="text-xs px-2 py-0.5 bg-accent/20 text-accent rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-muted-foreground">
              <p className="mb-4">关系图谱视图</p>
              <div className="w-32 h-32 glass rounded-lg flex items-center justify-center">
                <span className="text-4xl text-accent">⊙</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
