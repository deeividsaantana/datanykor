const CANDIDATE_DELIMITERS = [",", ";", "\t", "|"] as const;

function countDelimiterOutsideQuotes(line: string, delimiter: string): number {
  let inQuotes = false;
  let count = 0;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (!inQuotes && ch === delimiter) {
      count += 1;
    }
  }

  return count;
}

/**
 * Deterministically detects the most consistent CSV delimiter across sample lines.
 */
export function detectDelimiter(content: string): string {
  const sampleLines = content
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, 20);

  if (sampleLines.length === 0) {
    return ",";
  }

  let bestDelimiter = ",";
  let bestScore = -1;

  for (const candidate of CANDIDATE_DELIMITERS) {
    const counts = sampleLines.map((line) => countDelimiterOutsideQuotes(line, candidate));
    const nonZeroLines = counts.filter((c) => c > 0);

    if (nonZeroLines.length === 0) {
      continue;
    }

    const firstCount = counts[0] ?? 0;
    const consistentLines = counts.filter((c) => c === firstCount && c > 0).length;
    const totalMatches = counts.reduce((acc, c) => acc + c, 0);

    // Reward consistency across lines first, then total frequency
    const score = consistentLines * 1000 + totalMatches;

    if (score > bestScore) {
      bestScore = score;
      bestDelimiter = candidate;
    }
  }

  return bestDelimiter;
}
