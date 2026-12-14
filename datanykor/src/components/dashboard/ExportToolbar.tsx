import { Download, FileJson, FileSpreadsheet, FileText, RotateCcw } from "lucide-react";
import {
  buildJsonReport,
  buildMarkdownReport,
  buildSanitizedCsvSummary,
  sanitizeDownloadBaseName,
} from "@/exports";
import type { DatasetAnalysisResult } from "@/types/analysis";

interface ExportToolbarProps {
  result: DatasetAnalysisResult;
  onReset: () => void;
}

function triggerLocalDownload(fileName: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ExportToolbar({ result, onReset }: ExportToolbarProps) {
  const baseName = sanitizeDownloadBaseName(result.fileName);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Download className="h-4 w-4 text-emerald-400" />
        <span>Exportação local segura (com proteção contra CSV Formula Injection)</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() =>
            triggerLocalDownload(
              `${baseName}_report.json`,
              buildJsonReport(result),
              "application/json;charset=utf-8"
            )
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:border-slate-500 hover:bg-slate-700"
        >
          <FileJson className="h-3.5 w-3.5 text-sky-400" />
          JSON
        </button>

        <button
          type="button"
          onClick={() =>
            triggerLocalDownload(
              `${baseName}_report.md`,
              buildMarkdownReport(result),
              "text/markdown;charset=utf-8"
            )
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:border-slate-500 hover:bg-slate-700"
        >
          <FileText className="h-3.5 w-3.5 text-emerald-400" />
          Markdown
        </button>

        <button
          type="button"
          onClick={() =>
            triggerLocalDownload(
              `${baseName}_profile.csv`,
              buildSanitizedCsvSummary(result),
              "text/csv;charset=utf-8"
            )
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:border-slate-500 hover:bg-slate-700"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-amber-400" />
          CSV Sanitizado
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Limpar memória
        </button>
      </div>
    </div>
  );
}
