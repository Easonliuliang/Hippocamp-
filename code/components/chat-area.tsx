"use client"

import { useState } from "react"
import ChatMessage from "./chat-message"
import MessageInput from "./message-input"

interface Message {
  id: string
  type: "user" | "ai"
  content: string
  username?: string
  timestamp: Date
}

interface ChatAreaProps {
  selectedModel: string
  selectedChat: string | null
}

const mockMessages: Message[] = [
  {
    id: "1",
    type: "user",
    content: "What are the best practices for React performance optimization?",
    username: "You",
    timestamp: new Date(Date.now() - 5 * 60000),
  },
  {
    id: "2",
    type: "ai",
    content:
      "React performance optimization involves several key strategies:\n\n1. **Memoization** - Use React.memo() for components and useMemo() for expensive calculations\n2. **Code Splitting** - Implement lazy loading with React.lazy() and Suspense\n3. **Virtual Lists** - For large lists, use virtualization libraries\n4. **Avoid Inline Objects** - Define objects outside your component to prevent re-renders\n5. **Use Production Builds** - Always build for production in deployment",
    timestamp: new Date(Date.now() - 4 * 60000),
  },
  {
    id: "3",
    type: "user",
    content: "Can you give an example of memoization with useMemo?",
    username: "You",
    timestamp: new Date(Date.now() - 2 * 60000),
  },
  {
    id: "4",
    type: "ai",
    content: `Here's a practical example:\n\n\`\`\`jsx\nfunction ExpensiveComponent({ items }) {\n  const sorted = useMemo(() => {\n    return items.sort((a, b) => a.value - b.value);\n  }, [items]);\n\n  return <div>{sorted.map(item => <div key={item.id}>{item.name}</div>)}</div>;\n}\n\`\`\`\n\nThe sorting only happens when the \`items\` array changes, not on every render.`,
    timestamp: new Date(Date.now() - 1 * 60000),
  },
]

export default function ChatArea({ selectedModel, selectedChat }: ChatAreaProps) {
  const [messages, setMessages] = useState<Message[]>(mockMessages)

  const handleSendMessage = (content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content,
      username: "You",
      timestamp: new Date(),
    }
    setMessages([...messages, newMessage])

    // Simulate AI response with typewriter effect
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "ai",
        content: `I understand. You're asking about "${content}". That's a great question! I'd be happy to help you explore this topic further.`,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiMessage])
    }, 800)
  }

  return (
    <div className="flex-1 flex flex-col glass-dark border-r border-white/10 overflow-hidden">
      {/* Header */}
      <div className="h-16 border-b border-white/10 flex items-center justify-between px-6 slide-up-fade">
        <div>
          <h1 className="text-lg font-semibold text-foreground">{selectedChat ? "Conversation" : "New Chat"}</h1>
          <p className="text-xs text-muted-foreground">Model: {selectedModel}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full slide-up-fade">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto glass rounded-full flex items-center justify-center">
                <span className="text-2xl">💬</span>
              </div>
              <p className="text-muted-foreground text-sm">Start a conversation</p>
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <div key={message.id} style={{ animation: `slide-up-fade 0.5s ease-out ${index * 0.05}s forwards` }}>
              <ChatMessage message={message} />
            </div>
          ))
        )}
      </div>

      {/* Input Area */}
      <div className="p-6 border-t border-white/10">
        <MessageInput onSend={handleSendMessage} />
      </div>
    </div>
  )
}
