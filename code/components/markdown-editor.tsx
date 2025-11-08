"use client"

import { useState } from "react"

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
}

export default function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  const [showPreview, setShowPreview] = useState(false)

  const applyFormat = (before: string, after = "") => {
    const textarea = document.querySelector("textarea") as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = value.substring(start, end) || "文本"
    const newValue = value.substring(0, start) + before + selectedText + after + value.substring(end)

    onChange(newValue)

    setTimeout(() => {
      textarea.selectionStart = start + before.length
      textarea.selectionEnd = start + before.length + selectedText.length
      textarea.focus()
    }, 0)
  }

  return (
    <div className="flex flex-col gap-2 h-full">
      <div className="flex gap-2 flex-wrap items-center p-2 glass rounded-lg">
        <button
          onClick={() => applyFormat("**", "**")}
          title="加粗 (Cmd+B)"
          className="px-2 py-1 text-sm font-bold glass hover:bg-white/15 rounded transition-colors"
        >
          B
        </button>
        <button
          onClick={() => applyFormat("*", "*")}
          title="斜体 (Cmd+I)"
          className="px-2 py-1 text-sm italic glass hover:bg-white/15 rounded transition-colors"
        >
          I
        </button>
        <button
          onClick={() => applyFormat("`", "`")}
          title="代码"
          className="px-2 py-1 text-sm font-mono glass hover:bg-white/15 rounded transition-colors"
        >
          code
        </button>
        <div className="w-px h-4 bg-white/20" />
        <button
          onClick={() => applyFormat("# ")}
          title="标题1"
          className="px-2 py-1 text-sm glass hover:bg-white/15 rounded transition-colors"
        >
          H1
        </button>
        <button
          onClick={() => applyFormat("## ")}
          title="标题2"
          className="px-2 py-1 text-sm glass hover:bg-white/15 rounded transition-colors"
        >
          H2
        </button>
        <button
          onClick={() => applyFormat("- ")}
          title="列表"
          className="px-2 py-1 text-sm glass hover:bg-white/15 rounded transition-colors"
        >
          •
        </button>
        <button
          onClick={() => applyFormat("[", "](url)")}
          title="链接"
          className="px-2 py-1 text-sm glass hover:bg-white/15 rounded transition-colors"
        >
          🔗
        </button>
        <div className="flex-1" />
        <button
          onClick={() => setShowPreview(!showPreview)}
          className={`px-3 py-1 text-sm rounded transition-colors ${
            showPreview ? "glass bg-accent/20 text-accent" : "glass hover:bg-white/15"
          }`}
        >
          {showPreview ? "编辑" : "预览"}
        </button>
      </div>

      {!showPreview ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="记录你的想法、学习或发现... (支持 Markdown)"
          className="flex-1 px-4 py-3 glass-input resize-none"
        />
      ) : (
        <div className="flex-1 px-4 py-3 glass rounded-lg overflow-y-auto text-foreground/90 leading-relaxed whitespace-pre-wrap">
          {value || "预览内容将显示在这里..."}
        </div>
      )}
    </div>
  )
}
