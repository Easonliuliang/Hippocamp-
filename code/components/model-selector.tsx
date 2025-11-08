"use client"

import { useState } from "react"
import IconChevronDown from "./icons/icon-chevron-down"

const models = [
  { id: "gpt-4", name: "GPT-4", description: "Most capable" },
  { id: "gpt-4-turbo", name: "GPT-4 Turbo", description: "Faster" },
  { id: "gpt-3.5", name: "GPT-3.5", description: "Most efficient" },
  { id: "claude-3", name: "Claude 3", description: "Alternative" },
]

interface ModelSelectorProps {
  selectedModel: string
  onModelChange: (model: string) => void
}

export default function ModelSelector({ selectedModel, onModelChange }: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const selected = models.find((m) => m.id === selectedModel)

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 glass rounded-lg text-sm flex items-center justify-between hover:bg-white/15 transition-colors"
      >
        <div className="text-left">
          <p className="font-medium text-foreground">{selected?.name}</p>
          <p className="text-xs text-muted-foreground">{selected?.description}</p>
        </div>
        <IconChevronDown className={`w-4 h-4 text-accent transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 glass rounded-lg border-white/20 overflow-hidden shadow-lg z-10">
          {models.map((model) => (
            <button
              key={model.id}
              onClick={() => {
                onModelChange(model.id)
                setIsOpen(false)
              }}
              className={`w-full text-left px-4 py-3 text-sm transition-colors border-b border-white/10 last:border-b-0 ${
                selectedModel === model.id
                  ? "bg-accent/20 text-accent font-medium"
                  : "text-foreground hover:bg-white/10"
              }`}
            >
              <p className="font-medium">{model.name}</p>
              <p className="text-xs text-muted-foreground">{model.description}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
