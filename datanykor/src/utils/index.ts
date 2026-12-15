export function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${formatNumber(bytes / 1024)} KB`;
  return `${formatNumber(bytes / (1024 * 1024))} MB`;
}

export function formatDelimiterLabel(delimiter: string): string {
  if (delimiter === ",") return "Vírgula (,)";
  if (delimiter === ";") return "Ponto e vírgula (;)";
  if (delimiter === "\t") return "Tabulação (\\t)";
  if (delimiter === "|") return "Pipe (|)";
  return delimiter;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}

/**
 * When the wrong separator is used, the whole header ends up in a single column.
 * Returns the separator found inside that column name, if there is one.
 */
export function findLikelyDelimiter(columnNames: string[], used: string): string | null {
  const [onlyColumn, ...others] = columnNames;
  if (onlyColumn === undefined || others.length > 0) return null;
  return [";", ",", "\t", "|"].find((d) => d !== used && onlyColumn.includes(d)) ?? null;
}
