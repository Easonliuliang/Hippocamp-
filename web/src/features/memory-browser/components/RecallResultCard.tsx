type RecallResult = {
  text: string;
  metadata?: Record<string, string>;
  score: number;
};

export default function RecallResultCard({ item }: { item: RecallResult }) {
  const { text, metadata, score } = item;
  const source = metadata?.source ?? "unknown";
  const sourceUrl = metadata?.source_url;

  return (
    <div className="border rounded-lg p-3 mb-2 hover:shadow-sm transition">
      <p className="text-gray-900 whitespace-pre-wrap">{text}</p>
      <div className="text-xs text-gray-500 mt-2 flex justify-between gap-2">
        {sourceUrl ? (
          <a
            className="underline underline-offset-2"
            href={sourceUrl}
            target="_blank"
            rel="noreferrer"
          >
            {source}
          </a>
        ) : (
          <span>{source}</span>
        )}
        <span>{(score * 100).toFixed(1)}% 相关</span>
      </div>
    </div>
  );
}
