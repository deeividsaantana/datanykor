import type { ColumnStatistics, ColumnValueFrequency } from "@/types/analysis";

function roundTo(value: number, decimals = 4): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function computeColumnStatistics(
  values: number[]
): ColumnStatistics | undefined {
  if (values.length === 0) return undefined;

  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const min = sorted[0] ?? 0;
  const max = sorted[count - 1] ?? 0;

  let sum = 0;
  for (const val of sorted) {
    sum += val;
  }
  const mean = sum / count;

  const mid = Math.floor(count / 2);
  const median =
    count % 2 === 1
      ? (sorted[mid] ?? 0)
      : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;

  let varianceSum = 0;
  for (const val of sorted) {
    const diff = val - mean;
    varianceSum += diff * diff;
  }
  const stdDev = Math.sqrt(varianceSum / count);

  return {
    min: roundTo(min),
    max: roundTo(max),
    mean: roundTo(mean),
    median: roundTo(median),
    stdDev: roundTo(stdDev),
  };
}

export function computeTopValues(
  values: string[],
  limit = 5
): ColumnValueFrequency[] {
  if (values.length === 0) return [];

  const counts = new Map<string, number>();
  for (const raw of values) {
    counts.set(raw, (counts.get(raw) ?? 0) + 1);
  }

  const total = values.length;
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([value, count]) => ({
      value,
      count,
      percentage: roundTo((count / total) * 100, 2),
    }));
}
