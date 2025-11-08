"use client"

import type React from "react"

import { useState } from "react"
import MarkdownEditor from "../markdown-editor"

interface WriteModeProps {
  workspace: string
}

export default function WriteMode({ workspace }: WriteModeProps) {
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [tags, setTags] = useState("")
  const [source, setSource] = useState("")
  const [showTagSuggestions, setShowTagSuggestions] = useState(false)
  const [tagSuggestions] = useState(["AI", "编程", "设计", "学习", "工作", "个人"])

  const handleSave = () => {
    if (!title.trim()) {
      return
    }
    if (!content.trim()) {
      return
    }
    console.log("[v0] 保存记忆:", { title, content, tags, source, workspace })
  }

  const handleReset = () => {
    setTitle("")
    setContent("")
    setTags("")
    setSource("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "s") {
      e.preventDefault()
      handleSave()
    }
  }

  return (
    <div className="h-full flex flex-col overflow-hidden p-6 gap-4" onKeyDown={handleKeyDown}>
      {/* Title Input */}
      <div className="slide-up-fade-1">
        <label className="text-sm font-medium text-foreground mb-2 block">标题 *</label>
        <input
          type="text"
          placeholder="给你的记忆起个标题..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-2 glass-input"
        />
      </div>

      <div className="flex-1 flex flex-col slide-up-fade-2 min-h-0">
        <label className="text-sm font-medium text-foreground mb-2">详细内容 * (支持 Markdown)</label>
        <MarkdownEditor value={content} onChange={setContent} />
      </div>

      {/* Tags and Source */}
      <div className="grid grid-cols-2 gap-4 slide-up-fade-3">
        <div className="relative">
          <label className="text-sm font-medium text-foreground mb-2 block">标签</label>
          <input
            type="text"
            placeholder="用逗号分隔..."
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            onFocus={() => setShowTagSuggestions(true)}
            onBlur={() => setTimeout(() => setShowTagSuggestions(false), 200)}
            className="w-full px-4 py-2 glass-input"
          />
          {showTagSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-1 glass rounded-lg border border-white/20 z-40 max-h-32 overflow-y-auto">
              {tagSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setTags((prev) => (prev ? `${prev}, ${suggestion}` : suggestion))}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-accent/20 transition-colors text-foreground"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <label className="text-sm font-medium text-foreground mb-2 block">来源 (可选)</label>
          <input
            type="text"
            placeholder="书籍、网页、播客..."
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="w-full px-4 py-2 glass-input"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 slide-up-fade-4">
        <button
          onClick={handleSave}
          className="flex-1 py-3 bg-accent text-accent-foreground font-medium rounded-lg hover:bg-accent/90 transition-all"
        >
          保存记忆
        </button>
        <button
          onClick={handleReset}
          className="flex-1 py-3 glass rounded-lg hover:bg-white/15 transition-all text-foreground font-medium"
        >
          清空
        </button>
      </div>
    </div>
  )
}
