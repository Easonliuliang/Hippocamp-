"use client"

import type React from "react"

import { useState } from "react"
import IconSend from "./icons/icon-send"

interface MessageInputProps {
  onSend: (message: string) => void
}

export default function MessageInput({ onSend }: MessageInputProps) {
  const [input, setInput] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim()) {
      onSend(input)
      setInput("")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Type your message..."
        className="flex-1 px-4 py-3 glass rounded-lg text-sm bg-white/5 border-white/10 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
      />
      <button
        type="submit"
        disabled={!input.trim()}
        className="px-4 py-3 glass rounded-lg hover:bg-white/15 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
      >
        <IconSend className="w-5 h-5 text-accent" />
      </button>
    </form>
  )
}
