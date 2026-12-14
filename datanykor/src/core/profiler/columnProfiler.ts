import type {
  ColumnProfile,
  NormalizedCsvParseOptions,
} from "@/types/analysis";
import {
  computeColumnStatistics,
  computeTopValues,
} from "@/core/statistics/descriptiveStats";
import { inferColumnType } from "@/core/validation/typeAnalyzer";
import { clampPercentage } from "@/utils";

export type CellPresence = "empty" | "null-literal" | "present";

export function classifyCellPresence(
  rawValue: string,
  nullLiterals: Set<string>
): CellPresence {
  const trimmed = rawValue.trim();
  if (trimmed.length === 0) return "empty";
  if (nullLiterals.has(trimmed.toLowerCase())) return "null-literal";
  return "present";
}

export interface ColumnProfilingOutput {
  columns: ColumnProfile[];
  invalidTypeRowsByColumn: Record<string, number[]>;
  missingRowsByColumn: Record<string, number[]>;
  nullLiteralRowsByColumn: Record<string, number[]>;
  whitespaceIssueRowsByColumn: Record<string, number[]>;
  casingIssueRowsByColumn: Record<string, number[]>;
}

export function profileColumns(
  headers: string[],
  rows: string[][],
  options: NormalizedCsvParseOptions
): ColumnProfilingOutput {
  const rowOffset = options.hasHeader ? 2 : 1;
  const nullLiteralsSet = new Set(options.nullLiterals);
  const totalRows = rows.length;

  const columns: ColumnProfile[] = [];
  const invalidTypeRowsByColumn: Record<string, number[]> = {};
  const missingRowsByColumn: Record<string, number[]> = {};
  const nullLiteralRowsByColumn: Record<string, number[]> = {};
  const whitespaceIssueRowsByColumn: Record<string, number[]> = {};
  const casingIssueRowsByColumn: Record<string, number[]> = {};

  headers.forEach((name, colIdx) => {
    let emptyCount = 0;
    let nullLiteralCount = 0;

    const nonMissingEntries: Array<{ rowNumber: number; value: string }> = [];
    const nonMissingTrimmed: string[] = [];
    const uniqueValues = new Set<string>();

    const missingRows: number[] = [];
    const nullLiteralRows: number[] = [];
    const whitespaceRows: number[] = [];
    const casingVariants = new Map<string, Set<string>>();
    const casingRowMap = new Map<string, number[]>();

    for (let rowIdx = 0; rowIdx < totalRows; rowIdx += 1) {
      const row = rows[rowIdx] ?? [];
      const raw = row[colIdx] ?? "";
      const rowNumber = rowIdx + rowOffset;
      const presence = classifyCellPresence(raw, nullLiteralsSet);

      if (presence === "empty") {
        emptyCount += 1;
        missingRows.push(rowNumber);
        continue;
      }

      if (presence === "null-literal") {
        nullLiteralCount += 1;
        missingRows.push(rowNumber);
        nullLiteralRows.push(rowNumber);
        continue;
      }

      if (raw !== raw.trim()) {
        whitespaceRows.push(rowNumber);
      }

      const trimmed = raw.trim();
      nonMissingEntries.push({ rowNumber, value: trimmed });
      nonMissingTrimmed.push(trimmed);
      uniqueValues.add(trimmed);

      const lower = trimmed.toLowerCase();
      const variantSet = casingVariants.get(lower);
      if (variantSet) {
        variantSet.add(trimmed);
      } else {
        casingVariants.set(lower, new Set([trimmed]));
      }

      const rowList = casingRowMap.get(lower);
      if (rowList) {
        rowList.push(rowNumber);
      } else {
        casingRowMap.set(lower, [rowNumber]);
      }
    }

    const missingCount = emptyCount + nullLiteralCount;
    const nonMissingCount = totalRows - missingCount;
    const uniqueCount = uniqueValues.size;
    const duplicateCount = Math.max(0, nonMissingCount - uniqueCount);
    const completeness =
      totalRows === 0
        ? 0
        : Math.round(clampPercentage((nonMissingCount / totalRows) * 100) * 100) / 100;

    const typeResult = inferColumnType(nonMissingEntries, options.decimalSeparator);
    const statistics =
      typeResult.inferredType === "number" || typeResult.inferredType === "integer"
        ? computeColumnStatistics(typeResult.numericValues)
        : undefined;

    const topValues = computeTopValues(nonMissingTrimmed, 5);

    const casingIssueRows: number[] = [];
    if (typeResult.inferredType === "string" || typeResult.inferredType === "mixed") {
      for (const [lowerKey, variants] of casingVariants.entries()) {
        if (variants.size > 1) {
          const affected = casingRowMap.get(lowerKey) ?? [];
          casingIssueRows.push(...affected);
        }
      }
      casingIssueRows.sort((a, b) => a - b);
    }

    invalidTypeRowsByColumn[name] = typeResult.invalidRowIndices;
    missingRowsByColumn[name] = missingRows;
    nullLiteralRowsByColumn[name] = nullLiteralRows;
    whitespaceIssueRowsByColumn[name] = whitespaceRows;
    casingIssueRowsByColumn[name] = casingIssueRows;

    columns.push({
      name,
      index: colIdx,
      inferredType: typeResult.inferredType,
      totalRows,
      emptyCount,
      nullLiteralCount,
      missingCount,
      nonMissingCount,
      invalidTypeCount: typeResult.invalidRowIndices.length,
      uniqueCount,
      duplicateCount,
      completeness,
      statistics,
      topValues,
    });
  });

  return {
    columns,
    invalidTypeRowsByColumn,
    missingRowsByColumn,
    nullLiteralRowsByColumn,
    whitespaceIssueRowsByColumn,
    casingIssueRowsByColumn,
  };
}
