import {
  buildJsonReport,
  buildMarkdownReport,
  buildSanitizedCsvSummary,
  sanitizeDownloadBaseName,
} from "@/exports";
import type { DatasetAnalysisResult } from "@/types/analysis";
import { findLikelyDelimiter, formatBytes, formatDelimiterLabel, formatNumber, pluralize } from "@/utils";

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
  const likelyDelimiter = findLikelyDelimiter(
    result.columns.map((column) => column.name),
    result.delimiter,
  );
  const baseName = sanitizeDownloadBaseName(result.fileName);

  return (
    <section
      aria-label="Resumo do arquivo"
      className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8"
    >
      <div className="min-w-0">
        <h2 className="text-2xl font-semibold break-words">{result.fileName}</h2>
        <p className="mt-1">
          {pluralize(result.rowCount, "linha", "linhas")},{" "}
          {pluralize(result.columnCount, "coluna", "colunas")}
          {result.emptyColumnCount > 0 &&
            `, ${pluralize(result.emptyColumnCount, "coluna vazia", "colunas vazias")}`}
          {result.duplicateRowCount > 0 &&
            `, ${pluralize(result.duplicateRowCount, "linha repetida", "linhas repetidas")}`}
        </p>
        <p className="text-soft">
          {formatBytes(result.fileSizeBytes)}, separado por{" "}
          {formatDelimiterLabel(result.delimiter).toLowerCase()}, {result.encoding}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" onClick={onReset} className="btn">
            Analisar outro arquivo
          </button>
          <span className="text-soft">Baixar relatório:</span>
          <button
            type="button"
            className="link"
            onClick={() =>
              download(`${baseName}_relatorio.md`, buildMarkdownReport(result), "text/markdown")
            }
          >
            Markdown
          </button>
          <button
            type="button"
            className="link"
            onClick={() =>
              download(`${baseName}_colunas.csv`, buildSanitizedCsvSummary(result), "text/csv")
            }
          >
            CSV
          </button>
          <button
            type="button"
            className="link"
            onClick={() =>
              download(`${baseName}_relatorio.json`, buildJsonReport(result), "application/json")
            }
          >
            JSON
          </button>
        </div>
      </div>

      <div>
        <p className="text-soft">Nota de qualidade</p>
        <p className="text-5xl leading-none font-semibold tracking-tight">
          {formatNumber(result.score.overall)}
          <span className="text-soft text-lg font-normal tracking-normal"> de 100</span>
        </p>
      </div>

      {likelyDelimiter && (
        <p role="alert" className="bg-mark w-full px-4 py-3">
          O arquivo foi lido como uma coluna só. O separador parece ser{" "}
          {formatDelimiterLabel(likelyDelimiter).toLowerCase()}: troque nas opções de leitura, senão
          a nota não vale.
        </p>
      )}
    </section>
  );
}
