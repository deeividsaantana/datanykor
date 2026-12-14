import { describe, expect, it } from "vitest";
import {
  analyzeDuplicates,
  computeColumnStatistics,
  inferColumnType,
  parseNumericValue,
} from "@/core";

describe("Core Analyzers (Types, Stats, Duplicates)", () => {
  it("parses numbers with dot and comma decimal separators", () => {
    expect(parseNumericValue("1,234.56", ".")).toBe(1234.56);
    expect(parseNumericValue("1.234,56", ",")).toBe(1234.56);
    expect(parseNumericValue("abc", ".")).toBeNull();
  });

  it("infers dominant structured type and flags incompatible rows", () => {
    const result = inferColumnType(
      [
        { rowNumber: 2, value: "a@exemplo.com" },
        { rowNumber: 3, value: "b@exemplo.com" },
        { rowNumber: 4, value: "c@exemplo.com" },
        { rowNumber: 5, value: "nao-e-email" },
      ],
      "."
    );
    expect(result.inferredType).toBe("email");
    expect(result.invalidRowIndices).toEqual([5]);
  });

  it("computes min, max, mean, median, and stdDev deterministically", () => {
    const stats = computeColumnStatistics([10, 20, 30, 40]);
    expect(stats).toEqual({
      min: 10,
      max: 40,
      mean: 25,
      median: 25,
      stdDev: 11.1803,
    });
  });

  it("detects exact duplicate rows and column duplicates", () => {
    const dup = analyzeDuplicates(
      ["id", "city"],
      [
        ["1", "SP"],
        ["1", "SP"],
        ["2", "SP"],
      ],
      true
    );
    expect(dup.exactDuplicateRowCount).toBe(1);
    expect(dup.exactDuplicateRowNumbers).toEqual([3]);
    expect(dup.columnDuplicateCounts.city).toBe(2);
  });
});
