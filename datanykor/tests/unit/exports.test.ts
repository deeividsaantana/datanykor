import { describe, expect, it } from "vitest";
import { analyzeCsvDataset } from "@/core";
import {
  buildJsonReport,
  buildMarkdownReport,
  buildSanitizedCsvSummary,
  escapeCsvCell,
  sanitizeDownloadBaseName,
} from "@/exports";

describe("Safe Exports & CSV Formula Injection Protection", () => {
  it("escapes dangerous formula prefixes and quotes cells with commas", () => {
    expect(escapeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(escapeCsvCell("a,b")).toBe('"a,b"');
    expect(escapeCsvCell('=1+1,"test"')).toBe('"\'=1+1,""test"""');
  });

  it("sanitizes column names starting with formula chars in exported CSV summary", () => {
    const result = analyzeCsvDataset({
      fileName: "danger.csv",
      fileSizeBytes: 64,
      content: "=CMD,normal\n1,2",
    });

    const csv = buildSanitizedCsvSummary(result);
    expect(csv.split("\n")[1]?.startsWith("'=CMD,")).toBe(true);

    const json = JSON.parse(buildJsonReport(result)) as { fileName: string };
    expect(json.fileName).toBe("danger.csv");

    const md = buildMarkdownReport(result);
    expect(md).toContain("Pontuação de Qualidade");
    expect(sanitizeDownloadBaseName("meu arquivo (final).csv")).toBe(
      "meu_arquivo_final_"
    );
  });
});
