import { describe, expect, it } from "vitest";
import { parseMetadata } from "../src/utils/metadata";

describe("parseMetadata", () => {
  it("parses json objects", () => {
    expect(parseMetadata('{"source":"notes.md","tag":"docs"}')).toEqual({
      source: "notes.md",
      tag: "docs"
    });
  });

  it("falls back to key=value pairs", () => {
    expect(parseMetadata("source=notes.md, project=hippocamp")).toEqual({
      source: "notes.md",
      project: "hippocamp"
    });
  });

  it("ignores malformed pairs", () => {
    expect(parseMetadata("source=notes.md,broken,team=memory"))
      .toEqual({
        source: "notes.md",
        team: "memory"
      });
  });

  it("returns empty metadata for blanks", () => {
    expect(parseMetadata("   ")).toEqual({});
  });
});
