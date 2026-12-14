import { describe, expect, it } from "vitest";
import { detectDelimiter, normalizeCsvParseOptions, parseCsvContent } from "@/core/parser";

describe("CSV Parser & Delimiter Detection", () => {
  it("detects comma, semicolon, tab, and pipe delimiters", () => {
    expect(detectDelimiter("a,b,c\n1,2,3")).toBe(",");
    expect(detectDelimiter("a;b;c\n1;2;3")).toBe(";");
    expect(detectDelimiter("a\tb\tc\n1\t2\t3")).toBe("\t");
    expect(detectDelimiter("a|b|c\n1|2|3")).toBe("|");
  });

  it("strips UTF-8 BOM and disambiguates empty and duplicate headers", () => {
    const parsed = parseCsvContent("\uFEFFid,id,\n1,2,3");
    expect(parsed.headers).toEqual(["id", "id_2", "coluna_3"]);
    expect(parsed.warnings.map((w) => w.code)).toContain("DUPLICATE_HEADER");
    expect(parsed.warnings.map((w) => w.code)).toContain("EMPTY_HEADER");
  });

  it("records structural warnings for too few and too many fields", () => {
    const parsed = parseCsvContent("a,b\n1\n2,3,4");
    expect(parsed.rows).toEqual([
      ["1", ""],
      ["2", "3"],
    ]);
    expect(parsed.warnings.some((w) => w.code === "TOO_FEW_FIELDS")).toBe(true);
    expect(parsed.warnings.some((w) => w.code === "TOO_MANY_FIELDS")).toBe(true);
  });

  it("validates options with Zod and rejects invalid maxFileSizeBytes", () => {
    expect(() =>
      normalizeCsvParseOptions({ maxFileSizeBytes: -10 })
    ).toThrow();
    expect(() =>
      normalizeCsvParseOptions({ delimiter: "invalid-multi" })
    ).toThrow();
  });
});
