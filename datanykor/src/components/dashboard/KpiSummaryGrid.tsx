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
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-[#68707E]">
        <span className="font-semibold text-[#F4F5F7]">{result.fileName}</span>
        <span>/</span>
        <span>{formatBytes(result.fileSizeBytes)}</span>
        <span>/</span>
        <span>Delimitador: {formatDelimiterLabel(result.delimiter)}</span>
        <span>/</span>
        <span>Encoding: {result.encoding}</span>
        <span>/</span>
        <span className="text-emerald-400">Processado em {result.durationMs} ms</span>
      </div>

      <div className="grid gap-px overflow-hidden rounded-[6px] border border-[#22262E] bg-[#22262E] sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-[#111317] p-4 transition-colors hover:bg-[#14171D]">
          <div className="flex items-center justify-between text-[#9BA3B0]">
            <span className="font-mono text-[11px] tracking-[0.04em] uppercase">
              Linhas &amp; Colunas
            </span>
            <Rows3 className="h-3.5 w-3.5 text-sky-400" />
          </div>
          <p className="mt-2.5 font-mono text-2xl font-bold tracking-tight text-[#F4F5F7] tabular-nums">
            {result.rowCount.toLocaleString("pt-BR")}
          </p>
          <p className="mt-1 text-xs text-[#68707E]">
            {result.columnCount} colunas analisadas
          </p>
        </div>

        <div className="bg-[#111317] p-4 transition-colors hover:bg-[#14171D]">
          <div className="flex items-center justify-between text-[#9BA3B0]">
            <span className="font-mono text-[11px] tracking-[0.04em] uppercase">
              Colunas 100% Vazias
            </span>
            <Columns3 className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <p className="mt-2.5 font-mono text-2xl font-bold tracking-tight text-[#F4F5F7] tabular-nums">
            {result.emptyColumnCount}
          </p>
          <p className="mt-1 text-xs text-[#68707E]">
            {result.emptyColumnCount === 0
              ? "Nenhuma coluna totalmente vazia"
              : "Revise colunas sem preenchimento"}
          </p>
        </div>

        <div className="bg-[#111317] p-4 transition-colors hover:bg-[#14171D]">
          <div className="flex items-center justify-between text-[#9BA3B0]">
            <span className="font-mono text-[11px] tracking-[0.04em] uppercase">
              Linhas Duplicadas
            </span>
            <Copy className="h-3.5 w-3.5 text-amber-300" />
          </div>
          <p className="mt-2.5 font-mono text-2xl font-bold tracking-tight text-[#F4F5F7] tabular-nums">
            {result.duplicateRowCount.toLocaleString("pt-BR")}
          </p>
          <p className="mt-1 text-xs text-[#68707E]">
            {result.duplicateRowPercentage}% de registros repetidos exatos
          </p>
        </div>

        <div className="bg-[#111317] p-4 transition-colors hover:bg-[#14171D]">
          <div className="flex items-center justify-between text-[#9BA3B0]">
            <span className="font-mono text-[11px] tracking-[0.04em] uppercase">
              Diagnósticos
            </span>
            <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
          </div>
          <p className="mt-2.5 font-mono text-2xl font-bold tracking-tight text-[#F4F5F7] tabular-nums">
            {result.findings.length}
          </p>
          <p className="mt-1 text-xs text-[#68707E]">
            {errorCount} erro(s) • {warningCount} alerta(s)
          </p>
        </div>
      </div>
    </section>
  );
}
