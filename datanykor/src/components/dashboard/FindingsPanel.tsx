import { useMemo, useState } from "react";
import type { DataQualityFinding, FindingSeverity } from "@/types/analysis";
import { pluralize } from "@/utils";
import { SEVERITY_LABELS } from "@/utils/labels";

interface FindingsPanelProps {
  findings: DataQualityFinding[];
}

const RULE_TITLES: Record<string, string> = {
  PARSE_STRUCTURE_WARNING: "Estrutura irregular",
  EXACT_DUPLICATE_ROWS: "Linhas repetidas",
  EMPTY_COLUMN: "Coluna vazia",
  MISSING_VALUES: "Valores ausentes",
  NULL_LITERAL_VALUES: "Nulos escritos como texto",
  TYPE_MISMATCH: "Valores de outro tipo",
  MIXED_COLUMN_TYPE: "Tipos misturados",
  INCONSISTENT_CASING: "Maiúsculas e minúsculas misturadas",
  LEADING_TRAILING_WHITESPACE: "Espaços sobrando",
};

const SEVERITY: Record<FindingSeverity, { label: string; className: string }> = {
  error: { label: SEVERITY_LABELS.error, className: "text-bad" },
  warning: { label: SEVERITY_LABELS.warning, className: "text-warn" },
  info: { label: SEVERITY_LABELS.info, className: "text-soft" },
};

const MAX_ROWS_SHOWN = 12;

export function FindingsPanel({ findings }: FindingsPanelProps) {
  const [severityFilter, setSeverityFilter] = useState<FindingSeverity | "all">("all");
  const [columnFilter, setColumnFilter] = useState("all");

  const columns = useMemo(
    () => Array.from(new Set(findings.map((f) => f.column))),
    [findings]
  );

  const visibleFindings = findings.filter(
    (f) =>
      (severityFilter === "all" || f.severity === severityFilter) &&
      (columnFilter === "all" || f.column === columnFilter)
  );

  return (
    <section aria-labelledby="findings-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 id="findings-title" className="text-xl font-semibold">
          {findings.length === 0
            ? "Nenhum problema encontrado"
            : pluralize(findings.length, "problema encontrado", "problemas encontrados")}
        </h3>

        {findings.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filtrar por severidade"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as FindingSeverity | "all")}
              className="field"
            >
              <option value="all">Erros, alertas e avisos</option>
              <option value="error">Só erros</option>
              <option value="warning">Só alertas</option>
              <option value="info">Só avisos</option>
            </select>
            <select
              aria-label="Filtrar por coluna"
              value={columnFilter}
              onChange={(e) => setColumnFilter(e.target.value)}
              className="field max-w-48"
            >
              <option value="all">Todas as colunas</option>
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {findings.length > 0 && visibleFindings.length === 0 && (
        <p className="text-soft mt-4">Nada com esses filtros.</p>
      )}

      <ul className="border-line mt-4 border-t">
        {visibleFindings.map((finding) => {
          const severity = SEVERITY[finding.severity];
          return (
            <li
              key={finding.id}
              className="border-line grid gap-x-8 gap-y-1 border-b py-3.5 md:grid-cols-[4.5rem_minmax(0,1fr)_12rem]"
            >
              <span className={`font-semibold ${severity.className}`}>{severity.label}</span>
              <div>
                <h4 className="font-semibold">
                  {RULE_TITLES[finding.ruleId] ?? finding.ruleId}
                </h4>
                <p>
                  {finding.description}{" "}
                  <span className="text-soft">{finding.recommendation}</span>
                </p>
              </div>
              {finding.affectedRows.length > 0 && (
                <p className="text-soft text-sm md:text-right">
                  {finding.affectedRows.length === 1 ? "Linha " : "Linhas "}
                  {finding.affectedRows.slice(0, MAX_ROWS_SHOWN).join(", ")}
                  {finding.affectedRows.length > MAX_ROWS_SHOWN ? " e outras" : ""}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
