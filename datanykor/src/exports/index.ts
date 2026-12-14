import type { DatasetAnalysisResult } from "@/types/analysis";

const FORMULA_PREFIX_PATTERN = /^[=+\-@\t\r]/;

/**
 * Neutralizes CSV Formula Injection (CWE-1236) by prefixing dangerous cells
 * with a single quote before export.
 */
export function sanitizeCsvFormulaCell(value: string): string {
  if (FORMULA_PREFIX_PATTERN.test(value)) {
    return `'${value}`;
  }
  return value;
}

export function escapeCsvCell(rawValue: string | number | undefined): string {
  if (rawValue === undefined || rawValue === null) {
    return "";
  }
  const sanitized = sanitizeCsvFormulaCell(String(rawValue));
  if (/[",\r\n]/.test(sanitized)) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
}

export function buildJsonReport(result: DatasetAnalysisResult): string {
  return JSON.stringify(result, null, 2);
}

export function buildMarkdownReport(result: DatasetAnalysisResult): string {
  const lines: string[] = [
    `# Relatório de Qualidade de Dados — ${result.fileName}`,
    "",
    `- **Analisado em:** ${result.analyzedAtIso}`,
    `- **Linhas:** ${result.rowCount} | **Colunas:** ${result.columnCount}`,
    `- **Delimitador:** \`${result.delimiter === "\t" ? "\\t" : result.delimiter}\` | **Encoding:** ${result.encoding} | **Decimal:** \`${result.decimalSeparator}\``,
    `- **Colunas 100% vazias:** ${result.emptyColumnCount}`,
    `- **Linhas duplicadas exatas:** ${result.duplicateRowCount} (${result.duplicateRowPercentage}%)`,
    "",
    `## Pontuação de Qualidade: ${result.score.overall}/100`,
    "",
    "| Dimensão | Nota | Peso |",
    "| :--- | :---: | :---: |",
    `| Completude | ${result.score.completeness} | ${Math.round(result.score.weights.completeness * 100)}% |`,
    `| Unicidade | ${result.score.uniqueness} | ${Math.round(result.score.weights.uniqueness * 100)}% |`,
    `| Validade | ${result.score.validity} | ${Math.round(result.score.weights.validity * 100)}% |`,
    `| Consistência | ${result.score.consistency} | ${Math.round(result.score.weights.consistency * 100)}% |`,
    "",
    "## Perfil por Coluna",
    "",
    "| Coluna | Tipo | Completude | Ausentes | Únicos | Inválidos |",
    "| :--- | :--- | :---: | :---: | :---: | :---: |",
  ];

  for (const col of result.columns) {
    lines.push(
      `| ${col.name.replace(/\|/g, "\\|")} | ${col.inferredType} | ${col.completeness}% | ${col.missingCount} | ${col.uniqueCount} | ${col.invalidTypeCount} |`
    );
  }

  lines.push("", "## Diagnósticos (Findings)", "");

  if (result.findings.length === 0) {
    lines.push("Nenhum problema relevante de qualidade detectado.");
  } else {
    for (const f of result.findings) {
      lines.push(
        `- **[${f.severity.toUpperCase()}] \`${f.ruleId}\` (${f.column})**: ${f.description} — *Recomendação:* ${f.recommendation}`
      );
    }
  }

  return lines.join("\n");
}

export function buildSanitizedCsvSummary(result: DatasetAnalysisResult): string {
  const header = [
    "column",
    "inferred_type",
    "total_rows",
    "empty_count",
    "null_literal_count",
    "missing_count",
    "completeness_pct",
    "unique_count",
    "duplicate_count",
    "invalid_type_count",
    "min",
    "max",
    "mean",
    "median",
    "std_dev",
  ];

  const rows = result.columns.map((col) =>
    [
      col.name,
      col.inferredType,
      col.totalRows,
      col.emptyCount,
      col.nullLiteralCount,
      col.missingCount,
      col.completeness,
      col.uniqueCount,
      col.duplicateCount,
      col.invalidTypeCount,
      col.statistics?.min ?? "",
      col.statistics?.max ?? "",
      col.statistics?.mean ?? "",
      col.statistics?.median ?? "",
      col.statistics?.stdDev ?? "",
    ]
      .map((cell) => escapeCsvCell(cell))
      .join(",")
  );

  return [header.join(","), ...rows].join("\n");
}

export function sanitizeDownloadBaseName(fileName: string): string {
  return fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .slice(0, 64) || "datanykor_report";
}
