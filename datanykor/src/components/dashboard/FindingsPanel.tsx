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
        <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-medium text-rose-300">
          <AlertCircle className="h-3 w-3" />
          Erro
        </span>
      );
    }
    if (severity === "warning") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
          <AlertTriangle className="h-3 w-3" />
          Alerta
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
        <Info className="h-3 w-3" />
        Info
      </span>
    );
  };

  return (
    <section
      aria-label="Diagnósticos de qualidade"
      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">
            Diagnósticos Rastreáveis ({visibleFindings.length})
          </h3>
          <p className="text-xs text-slate-400">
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
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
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
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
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
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
          <span>
            {findings.length === 0
              ? "Nenhum problema de qualidade detectado neste dataset."
              : "Nenhum diagnóstico corresponde aos filtros aplicados."}
          </span>
        </div>
      ) : (
        <ul className="space-y-3">
          {visibleFindings.map((finding) => (
            <li
              key={finding.id}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                {renderBadge(finding.severity)}
                <code className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200">
                  {finding.ruleId}
                </code>
                <span className="text-xs font-medium text-slate-300">
                  Coluna: <span className="text-white">{finding.column}</span>
                </span>
                <span className="ml-auto text-xs text-slate-500 tabular-nums">
                  {finding.affectedCount} ocorrência(s)
                </span>
              </div>

              <p className="mt-2 text-sm text-slate-200">{finding.description}</p>
              <p className="mt-1.5 text-xs text-slate-400">
                <strong className="text-slate-300">Recomendação:</strong>{" "}
                {finding.recommendation}
              </p>

              {finding.affectedRows.length > 0 && (
                <p className="mt-2 font-mono text-[11px] text-slate-500">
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
