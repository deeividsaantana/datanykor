import { useMemo, useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { DataQualityFinding, FindingSeverity } from "@/types/analysis";

interface FindingsPanelProps {
  findings: DataQualityFinding[];
}

export function FindingsPanel({ findings }: FindingsPanelProps) {
  const [severityFilter, setSeverityFilter] = useState<FindingSeverity | "all">("all");
  const [columnFilter, setColumnFilter] = useState<string>("all");

  const columns = useMemo(
    () => Array.from(new Set(findings.map((f) => f.column))),
    [findings]
  );

  const visibleFindings = useMemo(
    () =>
      findings.filter((f) => {
        if (severityFilter !== "all" && f.severity !== severityFilter) return false;
        if (columnFilter !== "all" && f.column !== columnFilter) return false;
        return true;
      }),
    [findings, severityFilter, columnFilter]
  );

  const renderBadge = (severity: FindingSeverity) => {
    if (severity === "error") {
      return (
        <span className="inline-flex items-center gap-1 rounded-[3px] border border-red-500/35 bg-red-500/12 px-2 py-0.5 font-mono text-[10px] font-medium text-red-300 uppercase">
          <AlertCircle className="h-3 w-3" />
          Erro
        </span>
      );
    }
    if (severity === "warning") {
      return (
        <span className="inline-flex items-center gap-1 rounded-[3px] border border-amber-500/35 bg-amber-500/12 px-2 py-0.5 font-mono text-[10px] font-medium text-amber-300 uppercase">
          <AlertTriangle className="h-3 w-3" />
          Alerta
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-[3px] border border-sky-500/35 bg-sky-500/12 px-2 py-0.5 font-mono text-[10px] font-medium text-sky-300 uppercase">
        <Info className="h-3 w-3" />
        Info
      </span>
    );
  };

  const severityAccent = (severity: FindingSeverity) => {
    if (severity === "error") return "border-l-red-500";
    if (severity === "warning") return "border-l-amber-500";
    return "border-l-sky-400";
  };

  return (
    <section
      aria-label="Diagnósticos de qualidade"
      className="rounded-[6px] border border-[#22262E] bg-[#111317] p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-[-0.01em] text-[#F4F5F7]">
            Diagnósticos Rastreáveis ({visibleFindings.length})
          </h3>
          <p className="text-xs text-[#68707E]">
            Cada achado registra a regra (`ruleId`), linhas afetadas e recomendação prática.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filtrar por severidade"
            value={severityFilter}
            onChange={(e) =>
              setSeverityFilter(e.target.value as FindingSeverity | "all")
            }
            className="rounded-[4px] border border-[#2A303B] bg-[#0A0B0D] px-2.5 py-1.5 font-mono text-xs text-[#F4F5F7] focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">Todas as severidades</option>
            <option value="error">Somente erros</option>
            <option value="warning">Somente alertas</option>
            <option value="info">Somente informativos</option>
          </select>

          <select
            aria-label="Filtrar por coluna"
            value={columnFilter}
            onChange={(e) => setColumnFilter(e.target.value)}
            className="rounded-[4px] border border-[#2A303B] bg-[#0A0B0D] px-2.5 py-1.5 font-mono text-xs text-[#F4F5F7] focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">Todas as colunas</option>
            {columns.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
        </div>
      </div>

      {visibleFindings.length === 0 ? (
        <div className="flex items-center gap-3 rounded-[4px] border border-emerald-500/30 bg-emerald-500/[0.08] p-4 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            {findings.length === 0
              ? "Nenhum problema de qualidade detectado neste dataset."
              : "Nenhum diagnóstico corresponde aos filtros aplicados."}
          </span>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {visibleFindings.map((finding) => (
            <li
              key={finding.id}
              className={`rounded-[4px] border border-[#22262E] border-l-2 bg-[#0A0B0D] p-4 transition-colors hover:border-[#323844] ${severityAccent(finding.severity)}`}
            >
              <div className="flex flex-wrap items-center gap-2">
                {renderBadge(finding.severity)}
                <code className="rounded-[3px] border border-[#22262E] bg-[#16191F] px-2 py-0.5 font-mono text-[11px] text-[#F4F5F7]">
                  {finding.ruleId}
                </code>
                <span className="text-xs text-[#9BA3B0]">
                  Coluna:{" "}
                  <span className="font-mono font-medium text-[#F4F5F7]">
                    {finding.column}
                  </span>
                </span>
                <span className="ml-auto font-mono text-[11px] text-[#68707E] tabular-nums">
                  {finding.affectedCount} ocorrência(s)
                </span>
              </div>

              <p className="mt-2.5 text-sm text-[#E5E7EB]">{finding.description}</p>
              <p className="mt-1.5 text-xs text-[#9BA3B0]">
                <strong className="font-medium text-[#D1D5DB]">Recomendação:</strong>{" "}
                {finding.recommendation}
              </p>

              {finding.affectedRows.length > 0 && (
                <p className="mt-2 font-mono text-[11px] text-[#68707E]">
                  Linhas (amostra): {finding.affectedRows.slice(0, 12).join(", ")}
                  {finding.affectedCount > 12 ? " …" : ""}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
