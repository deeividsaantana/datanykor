import { AlertTriangle, Columns3, Copy, Rows3 } from "lucide-react";
import type { DatasetAnalysisResult } from "@/types/analysis";
import { formatBytes, formatDelimiterLabel } from "@/utils";

interface KpiSummaryGridProps {
  result: DatasetAnalysisResult;
}

export function KpiSummaryGrid({ result }: KpiSummaryGridProps) {
  const errorCount = result.findings.filter((f) => f.severity === "error").length;
  const warningCount = result.findings.filter((f) => f.severity === "warning").length;

  return (
    <section aria-label="Resumo do dataset" className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
        <span className="font-medium text-slate-200">{result.fileName}</span>
        <span>•</span>
        <span>{formatBytes(result.fileSizeBytes)}</span>
        <span>•</span>
        <span>Delimitador: {formatDelimiterLabel(result.delimiter)}</span>
        <span>•</span>
        <span>Encoding: {result.encoding}</span>
        <span>•</span>
        <span>Processado em {result.durationMs} ms</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Linhas &amp; Colunas</span>
            <Rows3 className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums">
            {result.rowCount.toLocaleString("pt-BR")}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {result.columnCount} colunas analisadas
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Colunas 100% Vazias</span>
            <Columns3 className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums">
            {result.emptyColumnCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {result.emptyColumnCount === 0
              ? "Nenhuma coluna totalmente vazia"
              : "Revise colunas sem preenchimento"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Linhas Duplicadas</span>
            <Copy className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums">
            {result.duplicateRowCount.toLocaleString("pt-BR")}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {result.duplicateRowPercentage}% de registros repetidos exatos
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Diagnósticos</span>
            <AlertTriangle className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums">
            {result.findings.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {errorCount} erro(s) • {warningCount} alerta(s)
          </p>
        </div>
      </div>
    </section>
  );
}
