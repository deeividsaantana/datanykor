import { z } from "zod";
import type { CsvParseOptions, NormalizedCsvParseOptions } from "@/types/analysis";

export const DEFAULT_MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
export const HARD_MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
export const DEFAULT_NULL_LITERALS = ["null", "n/a", "na", "nan", "none", "nil", "-"];

export const csvParseOptionsSchema = z.object({
  delimiter: z
    .string()
    .refine((val) => val === "auto" || val.length === 1, {
      message: "Delimiter must be 'auto' or a single character.",
    })
    .optional(),
  encoding: z
    .enum(["UTF-8", "ISO-8859-1", "windows-1252"])
    .optional(),
  decimalSeparator: z.enum([".", ","]).optional(),
  hasHeader: z.boolean().optional(),
  maxFileSizeBytes: z
    .number()
    .int()
    .positive()
    .max(HARD_MAX_FILE_SIZE_BYTES)
    .optional(),
  nullLiterals: z.array(z.string().max(32)).max(32).optional(),
});

export function normalizeCsvParseOptions(
  options?: CsvParseOptions
): NormalizedCsvParseOptions {
  const parsed = csvParseOptionsSchema.parse(options ?? {});

  return {
    delimiter: parsed.delimiter ?? "auto",
    encoding: parsed.encoding ?? "UTF-8",
    decimalSeparator: parsed.decimalSeparator ?? ".",
    hasHeader: parsed.hasHeader ?? true,
    maxFileSizeBytes: parsed.maxFileSizeBytes ?? DEFAULT_MAX_FILE_SIZE_BYTES,
    nullLiterals: (parsed.nullLiterals ?? DEFAULT_NULL_LITERALS).map((item) =>
      item.trim().toLowerCase()
    ),
  };
}
