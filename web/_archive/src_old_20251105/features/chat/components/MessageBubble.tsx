import type { ChatMessage } from "../types";

interface MessageBubbleProps {
  message: ChatMessage;
}

const roleStyle: Record<ChatMessage["role"], string> = {
  user:
    "ml-auto border border-brand-soft bg-gradient-to-br from-brand-soft/80 to-brand-soft/20 text-text-primary",
  assistant:
    "mr-auto border border-surface-stroke/70 bg-surface-card text-text-primary shadow-glowBlue/40",
  system:
    "mr-auto border border-surface-stroke/50 bg-surface-card/60 text-text-secondary backdrop-blur"
};

const roleAccent: Record<NonNullable<ChatMessage["accent"]>, string> = {
  cyan: "shadow-[0_0_24px_rgba(75,210,255,0.35)]",
  magenta: "shadow-[0_0_24px_rgba(255,118,225,0.35)]",
  lime: "shadow-[0_0_24px_rgba(157,255,106,0.28)]",
  amber: "shadow-[0_0_24px_rgba(255,199,97,0.32)]",
  neutral: "shadow-[0_16px_32px_rgba(7,10,15,0.45)]"
};

export function MessageBubble({ message }: MessageBubbleProps) {
  const accentClass = message.accent ? roleAccent[message.accent] : "";

  return (
    <article
      className={`w-full max-w-2xl rounded-3xl border px-6 py-5 text-sm leading-relaxed transition [mask-image:linear-gradient(180deg,rgba(255,255,255,0.92),rgba(255,255,255,0.64))] ${roleStyle[message.role]} ${accentClass}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-text-muted/70">
          {labelForRole(message.role)}
        </span>
        <time className="text-[11px] uppercase tracking-[0.18em] text-text-muted/60">
          {formatTimestamp(message.timestamp)}
        </time>
      </div>
      <p className="mt-3 whitespace-pre-line text-[0.95rem] text-text-primary/95">
        {message.content}
      </p>
      {message.metadataSummary ? (
        <div className="mt-3 rounded-2xl border border-surface-stroke/70 bg-surface-card/70 px-4 py-3 text-xs text-text-muted">
          {message.metadataSummary}
        </div>
      ) : null}
      {message.results ? <ResultGrid results={message.results} /> : null}
      {message.filters ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-text-muted/80">
          <span>Filters</span>
          {Object.entries(message.filters)
            .filter(([, value]) => value !== "" && value !== 0)
            .map(([key, value]) => (
              <span
                key={key}
                className="rounded-full border border-surface-stroke/60 bg-surface-card px-3 py-1 text-[10px] font-medium text-text-secondary"
              >
                {key}: {value as string}
              </span>
            ))}
        </div>
      ) : null}
    </article>
  );
}

function labelForRole(role: ChatMessage["role"]) {
  switch (role) {
    case "user":
      return "You";
    case "assistant":
      return "Hippocamp";
    default:
      return "System";
  }
}

function formatTimestamp(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function ResultGrid({ results }: { results: NonNullable<ChatMessage["results"]> }) {
  return (
    <div className="mt-5 grid gap-3 md:grid-cols-2">
      {results.map((result) => (
        <div
          key={`${result.id}-${result.score}`}
          className="flex h-full flex-col justify-between rounded-2xl border border-surface-stroke/70 bg-surface-card/80 p-4 text-xs text-text-secondary shadow-glowBlue/40"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-full border border-brand-soft bg-brand-soft/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-primary">
              Score {result.score.toFixed(3)}
            </span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-text-muted/70">
              {result.metadata.source ?? "unknown"}
            </span>
          </div>
          <p className="mt-3 line-clamp-4 text-sm text-text-primary/90">{result.text}</p>
          {result.ingests.length > 0 ? (
            <div className="mt-4 space-y-2 text-[11px] text-text-muted">
              {result.ingests.slice(0, 2).map((ingest) => (
                <div
                  key={ingest.hash}
                  className="rounded-2xl border border-surface-stroke/60 bg-surface-card px-3 py-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="uppercase tracking-[0.18em]">
                      {ingest.kind.replace("_", " ")}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.16em]">
                      {formatTimestamp(ingest.timestampMs)}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 break-all text-[11px] text-text-secondary">
                    {ingest.path}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-text-muted">
            {Object.entries(result.metadata).map(([key, value]) => (
              <span
                key={key}
                className="rounded-full border border-surface-stroke/60 bg-surface-card px-3 py-1 text-[10px] uppercase tracking-[0.14em]"
              >
                {key}: {String(value)}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
