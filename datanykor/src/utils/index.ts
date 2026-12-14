export function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDelimiterLabel(delimiter: string): string {
  if (delimiter === ",") return "Vírgula (,)";
  if (delimiter === ";") return "Ponto e vírgula (;)";
  if (delimiter === "\t") return "Tabulação (\\t)";
  if (delimiter === "|") return "Pipe (|)";
  return delimiter;
}
