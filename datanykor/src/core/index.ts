export const CORE_ENGINE_VERSION = "1.0.0";
export { analyzeCsvDataset } from "./analyzeDataset";
export { analyzeDuplicates } from "./duplicates/duplicateAnalyzer";
export {
  DEFAULT_MAX_FILE_SIZE_BYTES,
  DEFAULT_NULL_LITERALS,
  HARD_MAX_FILE_SIZE_BYTES,
  csvParseOptionsSchema,
  detectDelimiter,
  normalizeCsvParseOptions,
  parseCsvContent,
} from "./parser";
export { classifyCellPresence, profileColumns } from "./profiler/columnProfiler";
export {
  computeColumnStatistics,
  computeTopValues,
} from "./statistics/descriptiveStats";
export {
  classifyValueKind,
  inferColumnType,
  isBooleanValue,
  isDateValue,
  isEmailValue,
  isIntegerValue,
  isPhoneValue,
  parseNumericValue,
} from "./validation/typeAnalyzer";
