export type InferredColumnType =
  | "empty"
  | "string"
  | "number"
  | "integer"
  | "boolean"
  | "date"
  | "email"
  | "phone"
  | "mixed";

export type FindingSeverity = "info" | "warning" | "error";

export type DecimalSeparator = "." | ",";

export interface CsvParseOptions {
  delimiter?: string;
  encoding?: string;
  decimalSeparator?: DecimalSeparator;
  hasHeader?: boolean;
  maxFileSizeBytes?: number;
  nullLiterals?: string[];
}

export interface NormalizedCsvParseOptions {
  delimiter: string | "auto";
  encoding: string;
  decimalSeparator: DecimalSeparator;
  hasHeader: boolean;
  maxFileSizeBytes: number;
  nullLiterals: string[];
}

export interface CsvParseWarning {
  row: number;
  code: string;
  message: string;
}

export interface ParsedCsvDataset {
  headers: string[];
  rows: string[][];
  delimiter: string;
  warnings: CsvParseWarning[];
}

export interface ColumnValueFrequency {
  value: string;
  count: number;
  percentage: number;
}

export interface ColumnStatistics {
  min: number;
  max: number;
  mean: number;
  median: number;
  stdDev: number;
}

export interface ColumnProfile {
  name: string;
  index: number;
  inferredType: InferredColumnType;
  totalRows: number;
  emptyCount: number;
  nullLiteralCount: number;
  missingCount: number;
  nonMissingCount: number;
  invalidTypeCount: number;
  uniqueCount: number;
  duplicateCount: number;
  completeness: number;
  statistics?: ColumnStatistics;
  topValues: ColumnValueFrequency[];
}

export interface DuplicateAnalysisResult {
  exactDuplicateRowCount: number;
  exactDuplicateRowGroups: number;
  exactDuplicateRowNumbers: number[];
  columnDuplicateCounts: Record<string, number>;
}

export interface DataQualityFinding {
  id: string;
  ruleId: string;
  severity: FindingSeverity;
  column: string;
  affectedRows: number[];
  affectedCount: number;
  description: string;
  recommendation: string;
}

export interface QualityScoreBreakdown {
  overall: number;
  completeness: number;
  uniqueness: number;
  validity: number;
  consistency: number;
  weights: {
    completeness: number;
    uniqueness: number;
    validity: number;
    consistency: number;
  };
}

export interface DatasetAnalysisResult {
  fileName: string;
  fileSizeBytes: number;
  delimiter: string;
  encoding: string;
  decimalSeparator: DecimalSeparator;
  rowCount: number;
  columnCount: number;
  emptyColumnCount: number;
  duplicateRowCount: number;
  duplicateRowPercentage: number;
  analyzedAtIso: string;
  durationMs: number;
  parseWarnings: CsvParseWarning[];
  columns: ColumnProfile[];
  findings: DataQualityFinding[];
  score: QualityScoreBreakdown;
}

export interface AnalyzeCsvInput {
  fileName: string;
  fileSizeBytes: number;
  content: string;
  options?: CsvParseOptions;
}

export type CsvWorkerRequest = {
  type: "analyze";
  requestId: string;
  payload: AnalyzeCsvInput;
};

export type CsvWorkerResponse =
  | {
      type: "result";
      requestId: string;
      payload: DatasetAnalysisResult;
    }
  | {
      type: "error";
      requestId: string;
      error: string;
    };
