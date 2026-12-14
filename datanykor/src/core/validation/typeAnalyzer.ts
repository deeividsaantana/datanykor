import type { DecimalSeparator, InferredColumnType } from "@/types/analysis";

const MAX_FORMAT_CHECK_LENGTH = 256;

const BOOLEAN_TOKENS = new Set(["true", "false", "sim", "nao", "não", "yes", "no"]);

// Linear-time patterns (no nested quantifiers to avoid ReDoS)
const EMAIL_PATTERN = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const ISO_DATE_PATTERN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])([T ]\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:?\d{2})?)?$/;
const SLASH_DATE_PATTERN = /^(0?[1-9]|[12]\d|3[01])\/(0?[1-9]|1[0-2])\/\d{4}$/;
const PHONE_ALLOWED_PATTERN = /^[+\d()\s.-]{8,22}$/;

export function parseNumericValue(
  raw: string,
  decimalSeparator: DecimalSeparator
): number | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > 64) return null;

  let normalized = trimmed.replace(/\s+/g, "");

  if (decimalSeparator === ",") {
    // Allow thousand separator "." when decimal separator is "," (e.g. 1.234,56)
    if (/^[+-]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(normalized)) {
      normalized = normalized.replace(/\./g, "").replace(",", ".");
    } else if (/^[+-]?\d+(,\d+)?$/.test(normalized)) {
      normalized = normalized.replace(",", ".");
    } else {
      return null;
    }
  } else {
    // Allow thousand separator "," when decimal separator is "." (e.g. 1,234.56)
    if (/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(normalized)) {
      normalized = normalized.replace(/,/g, "");
    } else if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(normalized)) {
      return null;
    }
  }

  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

export function isIntegerValue(
  raw: string,
  decimalSeparator: DecimalSeparator
): boolean {
  const parsed = parseNumericValue(raw, decimalSeparator);
  if (parsed === null) return false;
  return Number.isInteger(parsed) && !raw.includes(decimalSeparator);
}

export function isBooleanValue(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > 10) return false;
  return BOOLEAN_TOKENS.has(trimmed.toLowerCase());
}

export function isEmailValue(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 5 || trimmed.length > MAX_FORMAT_CHECK_LENGTH) return false;
  return EMAIL_PATTERN.test(trimmed);
}

export function isDateValue(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 8 || trimmed.length > 35) return false;
  if (ISO_DATE_PATTERN.test(trimmed)) {
    const datePart = trimmed.slice(0, 10);
    const [yStr, mStr, dStr] = datePart.split("-");
    const year = Number(yStr);
    const month = Number(mStr);
    const day = Number(dStr);
    const candidate = new Date(Date.UTC(year, month - 1, day));
    return (
      candidate.getUTCFullYear() === year &&
      candidate.getUTCMonth() === month - 1 &&
      candidate.getUTCDate() === day
    );
  }
  if (SLASH_DATE_PATTERN.test(trimmed)) {
    const [dStr, mStr, yStr] = trimmed.split("/");
    const day = Number(dStr);
    const month = Number(mStr);
    const year = Number(yStr);
    const candidate = new Date(Date.UTC(year, month - 1, day));
    return (
      candidate.getUTCFullYear() === year &&
      candidate.getUTCMonth() === month - 1 &&
      candidate.getUTCDate() === day
    );
  }
  return false;
}

export function isPhoneValue(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 8 || trimmed.length > 22) return false;
  if (!PHONE_ALLOWED_PATTERN.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 && /[\s()+-]/.test(trimmed);
}

export type PrimitiveKind =
  | "integer"
  | "number"
  | "boolean"
  | "date"
  | "email"
  | "phone"
  | "string";

export function classifyValueKind(
  raw: string,
  decimalSeparator: DecimalSeparator
): PrimitiveKind {
  if (isEmailValue(raw)) return "email";
  if (isDateValue(raw)) return "date";
  if (isBooleanValue(raw)) return "boolean";
  if (isPhoneValue(raw)) return "phone";
  if (isIntegerValue(raw, decimalSeparator)) return "integer";
  if (parseNumericValue(raw, decimalSeparator) !== null) return "number";
  return "string";
}

export interface TypeInferenceOutput {
  inferredType: InferredColumnType;
  invalidRowIndices: number[];
  numericValues: number[];
}

/**
 * Infers column type from non-missing entries.
 * Only flags type mismatches when a dominant structured type (>= 70%) is clearly established.
 */
export function inferColumnType(
  entries: Array<{ rowNumber: number; value: string }>,
  decimalSeparator: DecimalSeparator
): TypeInferenceOutput {
  if (entries.length === 0) {
    return {
      inferredType: "empty",
      invalidRowIndices: [],
      numericValues: [],
    };
  }

  const counts: Record<PrimitiveKind, number> = {
    integer: 0,
    number: 0,
    boolean: 0,
    date: 0,
    email: 0,
    phone: 0,
    string: 0,
  };

  const classified = entries.map((entry) => ({
    ...entry,
    kind: classifyValueKind(entry.value, decimalSeparator),
  }));

  for (const item of classified) {
    counts[item.kind] += 1;
  }

  const total = entries.length;
  const totalNumeric = counts.integer + counts.number;

  // Check dominant structured types (threshold >= 70%)
  const structuredCandidates: Array<{ type: InferredColumnType; ratio: number }> = [
    { type: "email", ratio: counts.email / total },
    { type: "date", ratio: counts.date / total },
    { type: "boolean", ratio: counts.boolean / total },
    { type: "phone", ratio: counts.phone / total },
    {
      type: counts.number === 0 && counts.integer > 0 ? "integer" : "number",
      ratio: totalNumeric / total,
    },
  ];

  structuredCandidates.sort((a, b) => b.ratio - a.ratio);
  const topCandidate = structuredCandidates[0];

  if (topCandidate && topCandidate.ratio >= 0.7) {
    const inferredType = topCandidate.type;
    const invalidRowIndices: number[] = [];
    const numericValues: number[] = [];

    for (const item of classified) {
      const matches =
        inferredType === "number"
          ? item.kind === "number" || item.kind === "integer"
          : item.kind === inferredType;

      if (!matches) {
        invalidRowIndices.push(item.rowNumber);
      } else if (inferredType === "number" || inferredType === "integer") {
        const parsed = parseNumericValue(item.value, decimalSeparator);
        if (parsed !== null) numericValues.push(parsed);
      }
    }

    return {
      inferredType,
      invalidRowIndices,
      numericValues,
    };
  }

  // If no single structured type dominates, distinguish pure string vs genuinely mixed
  const nonStringRatio = 1 - counts.string / total;
  if (nonStringRatio >= 0.3 && counts.string / total >= 0.3) {
    return {
      inferredType: "mixed",
      invalidRowIndices: [],
      numericValues: [],
    };
  }

  return {
    inferredType: "string",
    invalidRowIndices: [],
    numericValues: [],
  };
}
