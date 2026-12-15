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
    expect(md).toContain("Nota de qualidade");
    expect(sanitizeDownloadBaseName("meu arquivo (final).csv")).toBe(
      "meu_arquivo_final_"
    );
  });

  it("writes the Markdown report in Portuguese, without internal codes", () => {
    const md = buildMarkdownReport(
      analyzeCsvDataset({
        fileName: "repetido.csv",
        fileSizeBytes: 64,
        content: "id,nome,obs\n1,Ana,\n1,Ana,\n2,Bia,",
      })
    );

    expect(md).toContain("**Erro, arquivo inteiro:** 1 linha é cópia exata");
    expect(md).toContain("**Erro, coluna obs:**");
    expect(md).toContain("| nome | texto |");
    expect(md).toContain("(33,33%)");
    expect(md).not.toMatch(/dataset|ERROR|EMPTY_COLUMN|string|integer/);
  });
});
