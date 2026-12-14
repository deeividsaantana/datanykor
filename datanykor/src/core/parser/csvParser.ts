import Papa from "papaparse";
import type {
  CsvParseOptions,
  CsvParseWarning,
  ParsedCsvDataset,
} from "@/types/analysis";
import { detectDelimiter } from "./delimiter";
import { normalizeCsvParseOptions } from "./options";

function stripBom(content: string): string {
  return content.charCodeAt(0) === 0xfeff ? content.slice(1) : content;
}

function normalizeHeaders(rawHeaders: string[]): {
  headers: string[];
  warnings: CsvParseWarning[];
} {
  const warnings: CsvParseWarning[] = [];
  const seen = new Map<string, number>();

  const headers = rawHeaders.map((raw, idx) => {
    const trimmed = raw.trim();
    const baseName = trimmed.length > 0 ? trimmed : `coluna_${idx + 1}`;

    if (trimmed.length === 0) {
      warnings.push({
        row: 1,
        code: "EMPTY_HEADER",
        message: `Cabeçalho vazio na coluna ${idx + 1}; identificado internamente como "${baseName}".`,
      });
    }

    const previousCount = seen.get(baseName) ?? 0;
    seen.set(baseName, previousCount + 1);

    if (previousCount > 0) {
      const disambiguated = `${baseName}_${previousCount + 1}`;
      warnings.push({
        row: 1,
        code: "DUPLICATE_HEADER",
        message: `Cabeçalho duplicado "${baseName}" na coluna ${idx + 1}; diferenciado como "${disambiguated}".`,
      });
      return disambiguated;
    }

    return baseName;
  });

  return { headers, warnings };
}

export function parseCsvContent(
  rawContent: string,
  options?: CsvParseOptions
): ParsedCsvDataset {
  const normalized = normalizeCsvParseOptions(options);
  const cleanContent = stripBom(rawContent);

  if (cleanContent.trim().length === 0) {
    return {
      headers: [],
      rows: [],
      delimiter: normalized.delimiter === "auto" ? "," : normalized.delimiter,
      warnings: [
        {
          row: 1,
          code: "EMPTY_FILE",
          message: "O arquivo CSV está vazio.",
        },
      ],
    };
  }

  const delimiter =
    normalized.delimiter === "auto"
      ? detectDelimiter(cleanContent)
      : normalized.delimiter;

  const parsed = Papa.parse<string[]>(cleanContent, {
    delimiter,
    header: false,
    skipEmptyLines: "greedy",
    dynamicTyping: false,
  });

  const warnings: CsvParseWarning[] = parsed.errors.map((err) => ({
    row: typeof err.row === "number" ? err.row + 1 : 1,
    code: err.code || "PARSE_ERROR",
    message: err.message,
  }));

  const rawRows = parsed.data.filter(
    (row) => Array.isArray(row) && !(row.length === 1 && (row[0] ?? "").trim() === "")
  );

  if (rawRows.length === 0) {
    return {
      headers: [],
      rows: [],
      delimiter,
      warnings,
    };
  }

  let headers: string[];
  let dataRows: string[][];

  if (normalized.hasHeader) {
    const firstRow = rawRows[0] ?? [];
    const headerResult = normalizeHeaders(firstRow);
    headers = headerResult.headers;
    warnings.push(...headerResult.warnings);
    dataRows = rawRows.slice(1);
  } else {
    const maxCols = rawRows.reduce((max, row) => Math.max(max, row.length), 0);
    headers = Array.from({ length: maxCols }, (_, idx) => `coluna_${idx + 1}`);
    dataRows = rawRows;
  }

  const expectedColumnCount = headers.length;
  const normalizedRows: string[][] = dataRows.map((row, idx) => {
    const humanRowNumber = normalized.hasHeader ? idx + 2 : idx + 1;

    if (row.length < expectedColumnCount) {
      warnings.push({
        row: humanRowNumber,
        code: "TOO_FEW_FIELDS",
        message: `Linha ${humanRowNumber} possui ${row.length} colunas (esperado: ${expectedColumnCount}).`,
      });
      return [
        ...row.map((cell) => (cell ?? "")),
        ...Array.from({ length: expectedColumnCount - row.length }, () => ""),
      ];
    }

    if (row.length > expectedColumnCount) {
      warnings.push({
        row: humanRowNumber,
        code: "TOO_MANY_FIELDS",
        message: `Linha ${humanRowNumber} possui ${row.length} colunas (esperado: ${expectedColumnCount}); colunas excedentes ignoradas na análise estruturada.`,
      });
      return row.slice(0, expectedColumnCount).map((cell) => cell ?? "");
    }

    return row.map((cell) => cell ?? "");
  });

  return {
    headers,
    rows: normalizedRows,
    delimiter,
    warnings,
  };
}
