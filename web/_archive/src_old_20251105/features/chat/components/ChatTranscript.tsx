import { MessageBubble } from "./MessageBubble";
import type { ChatMessage } from "../types";

interface ChatTranscriptProps {
  messages: ChatMessage[];
}

export function ChatTranscript({ messages }: ChatTranscriptProps) {
  return (
    <section className="flex-1 overflow-y-auto bg-gradient-to-b from-bg-soft via-bg-soft to-bg-soft/60 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
      </div>
    </section>
  );
}
