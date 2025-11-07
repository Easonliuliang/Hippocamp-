"use client"

import { useState, useEffect } from "react"
import IconSettings from "./icons/icon-settings"

interface MemoryPanelProps {
  filters: { dateRange: string; tags: string[] }
  onFiltersChange: (filters: { dateRange: string; tags: string[] }) => void
  workspace: string
}

export default function MemoryPanel({ filters, onFiltersChange, workspace }: MemoryPanelProps) {
  const [observerActive, setObserverActive] = useState(true)
  const [savedFilters, setSavedFilters] = useState(filters)

  useEffect(() => {
    const stored = localStorage.getItem(`filters-${workspace}`)
    if (stored) {
      const parsed = JSON.parse(stored)
      setSavedFilters(parsed)
      onFiltersChange(parsed)
    }
  }, [workspace])

  const updateFilter = (newFilter: { dateRange?: string; tags?: string[] }) => {
    const updated = { ...savedFilters, ...newFilter }
    setSavedFilters(updated)
    onFiltersChange(updated)
    localStorage.setItem(`filters-${workspace}`, JSON.stringify(updated))
  }

  return (
    <div className="w-72 glass-dark border-l border-white/10 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center gap-2 slide-up-fade">
        <IconSettings className="w-5 h-5 text-accent" />
        <h2 className="font-semibold text-foreground">Hippocamp</h2>
      </div>

      {/* Content - 增加间距从 space-y-6 到 space-y-8 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-8">
        {/* Filter Module */}
        <div className="space-y-3 slide-up-fade-1">
          <h3 className="text-sm font-semibold text-foreground">筛选器</h3>

          <div>
            <label className="text-xs font-medium text-foreground mb-2 block">时间范围</label>
            <select
              value={savedFilters.dateRange}
              onChange={(e) => updateFilter({ dateRange: e.target.value })}
              className="w-full px-3 py-2 glass rounded-lg text-sm bg-white/5 border-white/10 text-foreground"
            >
              <option value="all">全部时间</option>
              <option value="today">今天</option>
              <option value="week">本周</option>
              <option value="month">本月</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-foreground mb-2 block">标签</label>
            <div className="flex flex-wrap gap-2">
              {["AI", "编程", "设计", "学习"].map((tag) => (
                <button
                  key={tag}
                  onClick={() => {
                    const tags = savedFilters.tags.includes(tag)
                      ? savedFilters.tags.filter((t) => t !== tag)
                      : [...savedFilters.tags, tag]
                    updateFilter({ tags })
                  }}
                  className={`text-xs px-3 py-1 rounded-full transition-colors ${
                    savedFilters.tags.includes(tag)
                      ? "bg-accent/20 text-accent"
                      : "glass hover:bg-accent/20 hover:text-accent text-foreground/70"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-foreground mb-2 block">来源</label>
            <div className="flex flex-wrap gap-2">
              {["网页", "书籍", "笔记"].map((source) => (
                <button
                  key={source}
                  className="text-xs px-3 py-1 glass rounded-full hover:bg-accent/20 hover:text-accent transition-colors text-foreground/70"
                >
                  {source}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Observer Module */}
        <div className="space-y-3 slide-up-fade-2">
          <h3 className="text-sm font-semibold text-foreground">观察器</h3>

          <div className="glass-card p-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground/70">监视状态</span>
              <button
                onClick={() => setObserverActive(!observerActive)}
                className={`w-10 h-6 rounded-full transition-colors ${observerActive ? "bg-accent" : "bg-white/20"}`}
              />
            </div>

            <div className="text-xs text-muted-foreground">
              <p>监视目录: ~/Documents/Notes</p>
              <p>状态: {observerActive ? "运行中" : "暂停"}</p>
              <p>最近采集: 12 条记忆</p>
            </div>
          </div>
        </div>

        {/* Related Memories Module */}
        <div className="space-y-3 slide-up-fade-3">
          <h3 className="text-sm font-semibold text-foreground">相关记忆</h3>

          <div className="space-y-2">
            {["量子计算基础", "物理前沿研究", "计算机科学综述"].map((title, idx) => (
              <button
                key={idx}
                className="w-full text-left px-3 py-2 glass rounded-lg hover:bg-white/10 transition-colors text-sm text-foreground/70 hover:text-foreground truncate"
              >
                {title}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
