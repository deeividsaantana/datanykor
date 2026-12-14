import type {
  ColumnProfile,
  CsvParseWarning,
  DataQualityFinding,
  QualityScoreBreakdown,
} from "@/types/analysis";
import { clampPercentage } from "@/utils";

export const QUALITY_SCORE_WEIGHTS = {
  completeness: 0.35,
  uniqueness: 0.2,
  validity: 0.3,
  consistency: 0.15,
} as const;

export interface QualityScorerInput {
  rowCount: number;
  columns: ColumnProfile[];
  duplicateRowPercentage: number;
  parseWarnings: CsvParseWarning[];
  findings: DataQualityFinding[];
}

function round1(value: number): number {
  return Math.round(clampPercentage(value) * 10) / 10;
}

/**
 * Computes a transparent, decomposable quality score (0-100).
 * Every dimension and weight is returned explicitly so no opaque score is ever shown.
 */
export function computeQualityScore(
  input: QualityScorerInput
): QualityScoreBreakdown {
  if (input.rowCount === 0 || input.columns.length === 0) {
    return {
      overall: 0,
      completeness: 0,
      uniqueness: 0,
      validity: 0,
      consistency: 0,
      weights: { ...QUALITY_SCORE_WEIGHTS },
    };
  }

  // 1. Completeness: mean completeness across all columns
  const avgCompleteness =
    input.columns.reduce((acc, col) => acc + col.completeness, 0) /
    input.columns.length;
  const completeness = round1(avgCompleteness);

  // 2. Uniqueness: inverse of exact duplicate row percentage
  const uniqueness = round1(100 - input.duplicateRowPercentage);

  // 3. Validity: ratio of valid non-missing cells minus structural warning penalty
  const totalNonMissing = input.columns.reduce(
    (acc, col) => acc + col.nonMissingCount,
    0
  );
  const totalInvalidType = input.columns.reduce(
    (acc, col) => acc + col.invalidTypeCount,
    0
  );

  const rawValidity =
    totalNonMissing === 0
      ? 0
      : ((totalNonMissing - totalInvalidType) / totalNonMissing) * 100;
  const structurePenalty = Math.min(20, input.parseWarnings.length * 2);
  const validity = round1(rawValidity - structurePenalty);

  // 4. Consistency: penalizes mixed columns, inconsistent casing, whitespace & null literals
  const totalCells = input.rowCount * input.columns.length;
  let consistencyPenalty = 0;

  for (const finding of input.findings) {
    if (finding.ruleId === "MIXED_COLUMN_TYPE") {
      consistencyPenalty += 12;
    } else if (finding.ruleId === "INCONSISTENT_CASING") {
      consistencyPenalty += Math.min(15, (finding.affectedCount / totalCells) * 150 + 4);
    } else if (finding.ruleId === "LEADING_TRAILING_WHITESPACE") {
      consistencyPenalty += Math.min(8, (finding.affectedCount / totalCells) * 80 + 2);
    } else if (finding.ruleId === "NULL_LITERAL_VALUES") {
      consistencyPenalty += Math.min(6, (finding.affectedCount / totalCells) * 60 + 1);
    }
  }

  const consistency = round1(100 - consistencyPenalty);

  const overall = round1(
    completeness * QUALITY_SCORE_WEIGHTS.completeness +
      uniqueness * QUALITY_SCORE_WEIGHTS.uniqueness +
      validity * QUALITY_SCORE_WEIGHTS.validity +
      consistency * QUALITY_SCORE_WEIGHTS.consistency
  );

  return {
    overall,
    completeness,
    uniqueness,
    validity,
    consistency,
    weights: { ...QUALITY_SCORE_WEIGHTS },
  };
}
