import type { AnalyzeCsvInput, DatasetAnalysisResult } from "@/types/analysis";
import { analyzeDuplicates } from "@/core/duplicates/duplicateAnalyzer";
import { normalizeCsvParseOptions, parseCsvContent } from "@/core/parser";
import { profileColumns } from "@/core/profiler/columnProfiler";
import { computeQualityScore, evaluateQualityRules } from "@/quality";

export function analyzeCsvDataset(
  input: AnalyzeCsvInput
): DatasetAnalysisResult {
  const startMs = performance.now();
  const options = normalizeCsvParseOptions(input.options);

  if (input.fileSizeBytes > options.maxFileSizeBytes) {
    const limitMb = (options.maxFileSizeBytes / (1024 * 1024)).toFixed(0);
    throw new Error(
      `O arquivo excede o limite de segurança configurado (${limitMb} MB).`
    );
  }

  const parsed = parseCsvContent(input.content, options);
  const rowCount = parsed.rows.length;
  const columnCount = parsed.headers.length;

  const profiling = profileColumns(parsed.headers, parsed.rows, options);
  const duplicates = analyzeDuplicates(
    parsed.headers,
    parsed.rows,
    options.hasHeader
  );

  const emptyColumnCount = profiling.columns.filter(
    (col) => rowCount > 0 && col.missingCount === rowCount
  ).length;

  const duplicateRowPercentage =
    rowCount === 0
      ? 0
      : Math.round((duplicates.exactDuplicateRowCount / rowCount) * 10000) / 100;

  const findings = evaluateQualityRules({
    rowCount,
    columns: profiling.columns,
    duplicates,
    parseWarnings: parsed.warnings,
    invalidTypeRowsByColumn: profiling.invalidTypeRowsByColumn,
    missingRowsByColumn: profiling.missingRowsByColumn,
    nullLiteralRowsByColumn: profiling.nullLiteralRowsByColumn,
    whitespaceIssueRowsByColumn: profiling.whitespaceIssueRowsByColumn,
    casingIssueRowsByColumn: profiling.casingIssueRowsByColumn,
  });

  const score = computeQualityScore({
    rowCount,
    columns: profiling.columns,
    duplicateRowPercentage,
    parseWarnings: parsed.warnings,
    findings,
  });

  const durationMs = Math.max(0, Math.round((performance.now() - startMs) * 100) / 100);

  return {
    fileName: input.fileName,
    fileSizeBytes: input.fileSizeBytes,
    delimiter: parsed.delimiter,
    encoding: options.encoding,
    decimalSeparator: options.decimalSeparator,
    rowCount,
    columnCount,
    emptyColumnCount,
    duplicateRowCount: duplicates.exactDuplicateRowCount,
    duplicateRowPercentage,
    analyzedAtIso: new Date().toISOString(),
    durationMs,
    parseWarnings: parsed.warnings,
    columns: profiling.columns,
    findings,
    score,
  };
}
