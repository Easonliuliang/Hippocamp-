"use client"

import { useState, useEffect } from "react"
import IconSettings from "./icons/icon-settings"

interface SettingsModalProps {
  onClose: () => void
}

export default function SettingsModal({ onClose }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState("ai")
  const [settings, setSettings] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("app-settings")
      return saved ? JSON.parse(saved) : getDefaultSettings()
    }
    return getDefaultSettings()
  })

  const getDefaultSettings = () => ({
    aiModel: "gpt-4",
    apiKey: "",
    systemPrompt: "你是一个有帮助的助手。",
    observerPath: "~/Documents/Notes",
    autoBackup: true,
    backupFrequency: "daily",
    theme: "dark",
    fontSize: 14,
  })

  useEffect(() => {
    localStorage.setItem("app-settings", JSON.stringify(settings))
  }, [settings])

  const handleSave = () => {
    console.log("[v0] 设置已保存:", settings)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="glass rounded-xl border border-white/20 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <IconSettings className="w-6 h-6 text-accent" />
            <h2 className="text-xl font-semibold text-foreground">设置</h2>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Sidebar */}
          <div className="w-40 border-r border-white/10 p-4 space-y-2 overflow-y-auto">
            {[
              { id: "ai", label: "AI 设置" },
              { id: "observer", label: "观察器管理" },
              { id: "backup", label: "备份管理" },
              { id: "appearance", label: "外观" },
              { id: "shortcuts", label: "快捷键" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${
                  activeTab === tab.id
                    ? "glass bg-accent/20 text-accent"
                    : "hover:glass text-foreground/70 hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* AI Settings */}
            {activeTab === "ai" && (
              <div className="space-y-4 slide-up-fade">
                <h3 className="text-lg font-semibold text-foreground">AI 模型配置</h3>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">模型选择</label>
                  <select
                    value={settings.aiModel}
                    onChange={(e) => setSettings({ ...settings, aiModel: e.target.value })}
                    className="w-full px-3 py-2 glass rounded-lg text-sm bg-white/5 border-white/10 text-foreground"
                  >
                    <option value="gpt-4">GPT-4</option>
                    <option value="gpt-3.5">GPT-3.5 Turbo</option>
                    <option value="claude-3">Claude 3</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">API Key</label>
                  <input
                    type="password"
                    placeholder="输入你的 API Key..."
                    value={settings.apiKey}
                    onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
                    className="w-full px-3 py-2 glass rounded-lg text-sm bg-white/5 border-white/10 text-foreground"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">System Prompt</label>
                  <textarea
                    value={settings.systemPrompt}
                    onChange={(e) => setSettings({ ...settings, systemPrompt: e.target.value })}
                    className="w-full px-3 py-2 glass rounded-lg text-sm bg-white/5 border-white/10 text-foreground resize-none h-24"
                  />
                </div>
              </div>
            )}

            {/* Observer Settings */}
            {activeTab === "observer" && (
              <div className="space-y-4 slide-up-fade">
                <h3 className="text-lg font-semibold text-foreground">观察器配置</h3>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">监视目录</label>
                  <input
                    type="text"
                    placeholder="~/Documents/Notes"
                    value={settings.observerPath}
                    onChange={(e) => setSettings({ ...settings, observerPath: e.target.value })}
                    className="w-full px-3 py-2 glass rounded-lg text-sm bg-white/5 border-white/10 text-foreground"
                  />
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">支持的文件类型: .md, .txt, .json</p>
                </div>

                <div className="glass p-4 rounded-lg space-y-2 text-sm">
                  <p className="text-foreground font-medium">观察器状态</p>
                  <p className="text-muted-foreground">运行中 - 实时监视文件变化</p>
                </div>
              </div>
            )}

            {/* Backup Settings */}
            {activeTab === "backup" && (
              <div className="space-y-4 slide-up-fade">
                <h3 className="text-lg font-semibold text-foreground">备份管理</h3>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.autoBackup}
                    onChange={(e) => setSettings({ ...settings, autoBackup: e.target.checked })}
                    className="w-4 h-4 accent-accent"
                  />
                  <label className="text-sm text-foreground">启用自动备份</label>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">备份频率</label>
                  <select
                    value={settings.backupFrequency}
                    onChange={(e) => setSettings({ ...settings, backupFrequency: e.target.value })}
                    className="w-full px-3 py-2 glass rounded-lg text-sm bg-white/5 border-white/10 text-foreground"
                  >
                    <option value="hourly">每小时</option>
                    <option value="daily">每天</option>
                    <option value="weekly">每周</option>
                  </select>
                </div>

                <button className="w-full py-2 glass rounded-lg hover:bg-white/15 transition-colors text-sm font-medium text-foreground">
                  立即备份
                </button>
              </div>
            )}

            {/* Appearance */}
            {activeTab === "appearance" && (
              <div className="space-y-4 slide-up-fade">
                <h3 className="text-lg font-semibold text-foreground">外观设置</h3>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">主题</label>
                  <select
                    value={settings.theme}
                    onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
                    className="w-full px-3 py-2 glass rounded-lg text-sm bg-white/5 border-white/10 text-foreground"
                  >
                    <option value="dark">深色</option>
                    <option value="light">浅色</option>
                    <option value="auto">自动</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">字体大小</label>
                  <div className="flex gap-3">
                    <input
                      type="range"
                      min="12"
                      max="18"
                      value={settings.fontSize}
                      onChange={(e) => setSettings({ ...settings, fontSize: Number(e.target.value) })}
                      className="flex-1"
                    />
                    <span className="text-sm text-foreground w-8">{settings.fontSize}px</span>
                  </div>
                </div>
              </div>
            )}

            {/* Shortcuts */}
            {activeTab === "shortcuts" && (
              <div className="space-y-4 slide-up-fade">
                <h3 className="text-lg font-semibold text-foreground">键盘快捷键</h3>

                <div className="space-y-2 text-sm">
                  {[
                    { keys: "Cmd+N", action: "新建记忆" },
                    { keys: "Cmd+K", action: "打开搜索/召回" },
                    { keys: "Cmd+,", action: "打开设置" },
                    { keys: "Cmd+S", action: "保存记忆" },
                    { keys: "Esc", action: "关闭模态框" },
                  ].map((shortcut) => (
                    <div key={shortcut.keys} className="flex justify-between items-center glass p-2 rounded">
                      <span className="text-foreground/70">{shortcut.action}</span>
                      <kbd className="px-2 py-1 glass rounded text-xs font-mono text-accent border border-white/10">
                        {shortcut.keys}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/10 flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 glass rounded-lg hover:bg-white/15 transition-colors text-foreground font-medium"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors font-medium"
          >
            保存设置
          </button>
        </div>
      </div>
    </div>
  )
}
