"use client"

import { useState } from "react"

const mockMemoryDetails = {
  id: "1",
  title: "关于量子计算的讨论",
  content:
    "量子计算利用量子力学原理进行计算，与传统计算机有本质区别。\n\n关键概念：\n- **量子比特**: 传统比特是 0 或 1，量子比特可以是 0、1 或两者的叠加\n- **量子纠缠**: 多个量子比特之间的关联状态\n- **量子干涉**: 利用这些现象进行计算\n\n应用前景：\n- 密码破解\n- 药物分子模拟\n- 金融建模\n- 优化问题求解",
  tags: ["量子计算", "物理", "前沿技术"],
  source: "MIT Quantum Computing Course",
  createdAt: "2024-10-15",
  updatedAt: "2024-11-05",
}

interface DetailsModeProps {
  memoryId: string
}

export default function DetailsMode({ memoryId }: DetailsModeProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTitle, setEditedTitle] = useState(mockMemoryDetails.title)
  const [editedContent, setEditedContent] = useState(mockMemoryDetails.content)
  const [editedTags, setEditedTags] = useState(mockMemoryDetails.tags.join(", "))

  const handleSaveEdit = () => {
    console.log("[v0] 编辑记忆:", {
      id: memoryId,
      title: editedTitle,
      content: editedContent,
      tags: editedTags.split(",").map((t) => t.trim()),
    })
    setIsEditing(false)
  }

  const handleDelete = () => {
    if (confirm("确定要删除这条记忆吗？")) {
      console.log("[v0] 删除记忆:", memoryId)
    }
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
        {!isEditing ? (
          <div className="space-y-4 slide-up-fade">
            {/* Title */}
            <h1 className="text-2xl font-bold text-foreground">{mockMemoryDetails.title}</h1>

            {/* Metadata */}
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground border-b border-white/10 pb-4">
              <span>创建: {mockMemoryDetails.createdAt}</span>
              <span>更新: {mockMemoryDetails.updatedAt}</span>
              {mockMemoryDetails.source && <span>来源: {mockMemoryDetails.source}</span>}
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {mockMemoryDetails.tags.map((tag) => (
                <span key={tag} className="px-3 py-1 bg-accent/20 text-accent rounded-full text-sm font-medium">
                  {tag}
                </span>
              ))}
            </div>

            {/* Content */}
            <div className="text-foreground/90 leading-relaxed whitespace-pre-wrap font-medium">
              {mockMemoryDetails.content}
            </div>
          </div>
        ) : (
          <div className="space-y-4 slide-up-fade">
            {/* Edit Title */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">标题</label>
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="w-full px-4 py-2 glass-input"
              />
            </div>

            {/* Edit Content */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">内容</label>
              <textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                className="w-full px-4 py-3 glass-input resize-none h-48"
              />
            </div>

            {/* Edit Tags */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">标签</label>
              <input
                type="text"
                value={editedTags}
                onChange={(e) => setEditedTags(e.target.value)}
                placeholder="用逗号分隔..."
                className="w-full px-4 py-2 glass-input"
              />
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="p-6 border-t border-white/10 flex gap-3 slide-up-fade-4">
        {!isEditing ? (
          <>
            <button
              onClick={() => setIsEditing(true)}
              className="flex-1 py-2 px-4 glass rounded-lg hover:bg-white/15 hover:text-accent transition-all text-foreground font-medium"
            >
              编辑
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 py-2 px-4 glass rounded-lg hover:bg-red-500/20 hover:text-red-400 transition-all text-red-400 font-medium"
            >
              删除
            </button>
          </>
        ) : (
          <>
            <button
              onClick={handleSaveEdit}
              className="flex-1 py-2 px-4 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-all font-medium"
            >
              保存修改
            </button>
            <button
              onClick={() => {
                setIsEditing(false)
                setEditedTitle(mockMemoryDetails.title)
                setEditedContent(mockMemoryDetails.content)
              }}
              className="flex-1 py-2 px-4 glass rounded-lg hover:bg-white/15 transition-all text-foreground font-medium"
            >
              取消
            </button>
          </>
        )}
      </div>
    </div>
  )
}
