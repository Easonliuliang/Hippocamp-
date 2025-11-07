"use client"

import { useState, useEffect } from "react"

interface Message {
  id: string
  type: "user" | "ai"
  content: string
  username?: string
  timestamp: Date
}

interface ChatMessageProps {
  message: Message
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.type === "user"
  const [displayedContent, setDisplayedContent] = useState(isUser ? message.content : "")
  const [isTyping, setIsTyping] = useState(!isUser)

  useEffect(() => {
    if (isUser || displayedContent === message.content) return

    const timer = setTimeout(() => {
      if (displayedContent.length < message.content.length) {
        setDisplayedContent((prev) => prev + message.content[prev.length])
      } else {
        setIsTyping(false)
      }
    }, 10)

    return () => clearTimeout(timer)
  }, [displayedContent, message.content, isUser])

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"} slide-up-fade`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full glass flex items-center justify-center flex-shrink-0 text-sm font-semibold">
          AI
        </div>
      )}

      <div className={`max-w-md ${isUser ? "order-2" : "order-1"}`}>
        {!isUser && <p className="text-xs font-medium text-muted-foreground mb-1">Assistant</p>}
        <div
          className={`px-4 py-3 rounded-lg backdrop-blur-md border transition-all ${
            isUser
              ? "glass-dark bg-accent/20 border-accent/30 text-foreground"
              : "glass border-white/20 text-foreground"
          }`}
        >
          <p className="text-sm whitespace-pre-wrap break-words">
            {displayedContent}
            {isTyping && <span className="inline-block w-1 h-4 ml-1 bg-accent animate-pulse" />}
          </p>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full glass flex items-center justify-center flex-shrink-0 text-sm font-semibold bg-accent/20 text-accent">
          U
        </div>
      )}
    </div>
  )
}
