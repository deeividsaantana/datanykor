import {
  buildJsonReport,
  buildMarkdownReport,
  buildSanitizedCsvSummary,
  sanitizeDownloadBaseName,
} from "@/exports";
import type { DatasetAnalysisResult } from "@/types/analysis";
import { formatBytes, formatDelimiterLabel, formatNumber, pluralize } from "@/utils";

interface ResultHeaderProps {
  result: DatasetAnalysisResult;
  onReset: () => void;
}

function download(fileName: string, content: string, mimeType: string) {
  const url = URL.createObjectURL(new Blob([content], { type: `${mimeType};charset=utf-8` }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ResultHeader({ result, onReset }: ResultHeaderProps) {
  const baseName = sanitizeDownloadBaseName(result.fileName);

  return (
    <section aria-label="Resumo do arquivo">
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold break-words">{result.fileName}</h2>
          <p className="mt-1">
            {pluralize(result.rowCount, "linha", "linhas")},{" "}
            {pluralize(result.columnCount, "coluna", "colunas")}
            {result.emptyColumnCount > 0 &&
              `, ${pluralize(result.emptyColumnCount, "coluna vazia", "colunas vazias")}`}
            {result.duplicateRowCount > 0 &&
              `, ${pluralize(result.duplicateRowCount, "linha repetida", "linhas repetidas")} (${formatNumber(result.duplicateRowPercentage)}%)`}
          </p>
          <p className="text-soft text-sm">
            {formatBytes(result.fileSizeBytes)}, separado por{" "}
            {formatDelimiterLabel(result.delimiter).toLowerCase()}, {result.encoding}
          </p>
        </div>
        <button type="button" onClick={onReset} className="btn">
          Analisar outro arquivo
        </button>
      </div>

      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
        <span className="text-soft">Baixar relatório:</span>
        <button
          type="button"
          className="link"
          onClick={() =>
            download(`${baseName}_report.md`, buildMarkdownReport(result), "text/markdown")
          }
        >
          Markdown
        </button>
        <button
          type="button"
          className="link"
          onClick={() =>
            download(`${baseName}_profile.csv`, buildSanitizedCsvSummary(result), "text/csv")
          }
        >
          CSV
        </button>
        <button
          type="button"
          className="link"
          onClick={() =>
            download(`${baseName}_report.json`, buildJsonReport(result), "application/json")
          }
        >
          JSON
        </button>
      </p>
    </section>
  );
}
