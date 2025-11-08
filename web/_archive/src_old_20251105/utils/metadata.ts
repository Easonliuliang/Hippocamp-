export type Metadata = Record<string, string>;

export function parseMetadata(raw: string): Metadata {
  if (!raw.trim()) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return Object.fromEntries(
        Object.entries(parsed).map(([key, value]) => [key, String(value)])
      );
    }
  } catch {
    // fall through and try key=value pairs
  }

  return raw.split(",").reduce<Metadata>((acc, pair) => {
    const [key, value] = pair.split("=").map((segment) => segment.trim());
    if (key && value) {
      acc[key] = value;
    }
    return acc;
  }, {});
}
