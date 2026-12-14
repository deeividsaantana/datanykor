import { describe, expect, it } from "vitest";
import { sanitizeCsvFormulaCell } from "@/exports";
import { clampPercentage } from "@/utils";

describe("Sprint 0 foundation checks", () => {
  it("neutralizes dangerous CSV formula prefixes on export", () => {
    expect(sanitizeCsvFormulaCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(sanitizeCsvFormulaCell("+1+1")).toBe("'+1+1");
    expect(sanitizeCsvFormulaCell("-2+3")).toBe("'-2+3");
    expect(sanitizeCsvFormulaCell("@cmd")).toBe("'@cmd");
    expect(sanitizeCsvFormulaCell("normal text")).toBe("normal text");
  });

  it("clamps percentages to [0, 100]", () => {
    expect(clampPercentage(-10)).toBe(0);
    expect(clampPercentage(42.5)).toBe(42.5);
    expect(clampPercentage(150)).toBe(100);
    expect(clampPercentage(Number.NaN)).toBe(0);
  });
});
