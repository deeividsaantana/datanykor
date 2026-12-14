import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { analyzeCsvDataset } from "@/core";

function readFixture(fileName: string): string {
  return fs.readFileSync(
    path.resolve(process.cwd(), "tests/fixtures", fileName),
    "utf8"
  );
}

describe("Integration: Full CSV Analysis Pipeline", () => {
  it("scores clean-basic.csv with 100 and zero findings (no false positives)", () => {
    const content = readFixture("clean-basic.csv");
    const result = analyzeCsvDataset({
      fileName: "clean-basic.csv",
      fileSizeBytes: Buffer.byteLength(content, "utf8"),
      content,
    });

    expect(result.rowCount).toBe(4);
    expect(result.columnCount).toBe(6);
    expect(result.emptyColumnCount).toBe(0);
    expect(result.duplicateRowCount).toBe(0);
    expect(result.findings).toHaveLength(0);
    expect(result.score.overall).toBe(100);
    expect(
      result.score.weights.completeness +
        result.score.weights.uniqueness +
        result.score.weights.validity +
        result.score.weights.consistency
    ).toBeCloseTo(1, 5);
  });

  it("detects empty column, duplicates, null literals, invalid email, casing, and whitespace in anomalies-known.csv", () => {
    const content = readFixture("anomalies-known.csv");
    const result = analyzeCsvDataset({
      fileName: "anomalies-known.csv",
      fileSizeBytes: Buffer.byteLength(content, "utf8"),
      content,
      options: { decimalSeparator: "," },
    });

    expect(result.delimiter).toBe(";");
    expect(result.emptyColumnCount).toBe(1);
    expect(result.duplicateRowCount).toBe(1);

    const ruleIds = result.findings.map((f) => f.ruleId);
    expect(ruleIds).toContain("EMPTY_COLUMN");
    expect(ruleIds).toContain("EXACT_DUPLICATE_ROWS");
    expect(ruleIds).toContain("TYPE_MISMATCH");
    expect(ruleIds).toContain("NULL_LITERAL_VALUES");
    expect(ruleIds).toContain("INCONSISTENT_CASING");
    expect(ruleIds).toContain("LEADING_TRAILING_WHITESPACE");

    const valorCol = result.columns.find((c) => c.name === "valor");
    expect(valorCol?.inferredType).toBe("number");
    expect(valorCol?.nullLiteralCount).toBe(1);
    expect(valorCol?.statistics?.min).toBe(100.5);
    expect(valorCol?.statistics?.max).toBe(400.75);
  });

  it("handles malformed-and-injection.csv without throwing and records parse warnings", () => {
    const content = readFixture("malformed-and-injection.csv");
    const result = analyzeCsvDataset({
      fileName: "malformed-and-injection.csv",
      fileSizeBytes: Buffer.byteLength(content, "utf8"),
      content,
    });

    expect(result.parseWarnings.length).toBeGreaterThanOrEqual(2);
    expect(
      result.findings.some((f) => f.ruleId === "PARSE_STRUCTURE_WARNING")
    ).toBe(true);
  });

  it("rejects files exceeding configured maxFileSizeBytes", () => {
    expect(() =>
      analyzeCsvDataset({
        fileName: "huge.csv",
        fileSizeBytes: 30 * 1024 * 1024,
        content: "a,b\n1,2",
        options: { maxFileSizeBytes: 10 * 1024 * 1024 },
      })
    ).toThrow(/limite de segurança/i);
  });

  it("processes 10,000 synthetic rows smoothly within local performance budget", () => {
    const lines = ["id,categoria,valor,email"];
    for (let i = 1; i <= 10_000; i += 1) {
      lines.push(`${i},cat_${i % 5},${(i * 1.5).toFixed(2)},user${i}@exemplo.com`);
    }
    const content = lines.join("\n");

    const result = analyzeCsvDataset({
      fileName: "perf_10k.csv",
      fileSizeBytes: Buffer.byteLength(content, "utf8"),
      content,
    });

    expect(result.rowCount).toBe(10_000);
    expect(result.score.overall).toBe(100);
    expect(result.durationMs).toBeLessThan(5_000);
  });
});
