import type { DuplicateAnalysisResult } from "@/types/analysis";

const ROW_KEY_SEPARATOR = "\u001F";

export function analyzeDuplicates(
  headers: string[],
  rows: string[][],
  hasHeader: boolean
): DuplicateAnalysisResult {
  const rowOffset = hasHeader ? 2 : 1;
  const rowGroups = new Map<string, number[]>();

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i] ?? [];
    const key = row.map((cell) => cell.trim()).join(ROW_KEY_SEPARATOR);
    const existing = rowGroups.get(key);
    const rowNumber = i + rowOffset;

    if (existing) {
      existing.push(rowNumber);
    } else {
      rowGroups.set(key, [rowNumber]);
    }
  }

  let exactDuplicateRowCount = 0;
  let exactDuplicateRowGroups = 0;
  const exactDuplicateRowNumbers: number[] = [];

  for (const group of rowGroups.values()) {
    if (group.length > 1) {
      exactDuplicateRowGroups += 1;
      exactDuplicateRowCount += group.length - 1;
      exactDuplicateRowNumbers.push(...group.slice(1));
    }
  }

  exactDuplicateRowNumbers.sort((a, b) => a - b);

  const columnDuplicateCounts: Record<string, number> = {};
  headers.forEach((header, colIdx) => {
    const seen = new Set<string>();
    let duplicates = 0;

    for (const row of rows) {
      const value = (row[colIdx] ?? "").trim();
      if (value.length === 0) continue;
      if (seen.has(value)) {
        duplicates += 1;
      } else {
        seen.add(value);
      }
    }

    columnDuplicateCounts[header] = duplicates;
  });

  return {
    exactDuplicateRowCount,
    exactDuplicateRowGroups,
    exactDuplicateRowNumbers,
    columnDuplicateCounts,
  };
}
