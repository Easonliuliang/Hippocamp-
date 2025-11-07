"use client"

import ModelSelector from "./model-selector"
import IconSettings from "./icons/icon-settings"
import { useState } from "react"

interface SettingsPanelProps {
  selectedModel: string
  onModelChange: (model: string) => void
}

export default function SettingsPanel({ selectedModel, onModelChange }: SettingsPanelProps) {
  const [temperature, setTemperature] = useState(0.7)

  const snapToMagneticPoint = (value: number) => {
    const snapPoints = [0, 0.2, 0.5, 0.8, 1]
    const nearest = snapPoints.reduce((prev, curr) => (Math.abs(curr - value) < Math.abs(prev - value) ? curr : prev))
    const distance = Math.abs(nearest - value)
    return distance < 0.08 ? nearest : value
  }

  return (
    <div className="w-72 glass-dark border-l border-white/10 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center gap-2 slide-up-fade">
        <IconSettings className="w-5 h-5 text-accent" />
        <h2 className="font-semibold text-foreground">Settings & Context</h2>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Model Selection */}
        <div className="space-y-2 slide-up-fade-1">
          <label className="text-sm font-medium text-foreground">AI Model</label>
          <ModelSelector selectedModel={selectedModel} onModelChange={onModelChange} />
        </div>

        {/* Context Settings */}
        <div className="space-y-3 slide-up-fade-2">
          <h3 className="text-sm font-semibold text-foreground">Context</h3>

          <div className="space-y-2">
            <label className="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" defaultChecked className="w-4 h-4 accent-accent transition-all" />
              <span className="text-sm text-foreground/80 group-hover:text-foreground transition-colors">
                Remember conversation history
              </span>
            </label>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" defaultChecked className="w-4 h-4 accent-accent transition-all" />
              <span className="text-sm text-foreground/80 group-hover:text-foreground transition-colors">
                Enable web search
              </span>
            </label>
          </div>
        </div>

        {/* System Prompt */}
        <div className="space-y-2 slide-up-fade-3">
          <label className="text-sm font-medium text-foreground">System Prompt</label>
          <textarea
            defaultValue="You are a helpful AI assistant."
            className="w-full px-3 py-2 glass rounded-lg text-sm bg-white/5 border-white/10 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all resize-none h-24"
          />
        </div>

        {/* Temperature */}
        <div className="space-y-2 slide-up-fade-4">
          <label className="text-sm font-medium text-foreground">Temperature</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={temperature}
            onChange={(e) => setTemperature(Number.parseFloat(e.target.value))}
            onMouseUp={(e) => setTemperature(snapToMagneticPoint(temperature))}
            onTouchEnd={(e) => setTemperature(snapToMagneticPoint(temperature))}
            className="w-full h-2 glass rounded-lg appearance-none cursor-pointer bg-white/10 magnetic-slider accent-accent transition-all hover:accent-accent/80"
          />
          <p className="text-xs text-muted-foreground">
            {temperature.toFixed(2)} - {temperature < 0.4 ? "Precise" : temperature < 0.7 ? "Balanced" : "Creative"}
          </p>
        </div>
      </div>
    </div>
  )
}
