import { Fragment, useMemo, useState } from "react";
import type { ColumnProfile, InferredColumnType } from "@/types/analysis";
import { formatNumber } from "@/utils";

interface ColumnProfileTableProps {
  columns: ColumnProfile[];
}

type SortKey = "index" | "name" | "completeness" | "missingCount" | "uniqueCount";

const TYPE_LABELS: Record<InferredColumnType, string> = {
  empty: "vazia",
  string: "texto",
  number: "número",
  integer: "inteiro",
  boolean: "sim/não",
  date: "data",
  email: "e-mail",
  phone: "telefone",
  mixed: "misturado",
};

function ColumnDetails({ column }: { column: ColumnProfile }) {
  const stats = column.statistics;

  return (
    <div className="flex flex-wrap gap-x-16 gap-y-6">
      <div>
        <h4 className="font-semibold">Valores mais comuns</h4>
        {column.topValues.length > 0 ? (
          <ul className="mt-1">
            {column.topValues.map((item) => (
              <li key={item.value} className="flex gap-4">
                <span className="max-w-64 min-w-32 truncate">{item.value}</span>
                <span className="text-soft tabular-nums">
                  {formatNumber(item.count)} ({formatNumber(item.percentage)}%)
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-soft mt-1">A coluna não tem valores.</p>
        )}
      </div>

      {stats && (
        <div>
          <h4 className="font-semibold">Estatísticas</h4>
          <dl className="mt-1 grid grid-cols-[auto_auto] gap-x-6 tabular-nums">
            <dt className="text-soft">Mínimo</dt>
            <dd className="text-right">{formatNumber(stats.min)}</dd>
            <dt className="text-soft">Máximo</dt>
            <dd className="text-right">{formatNumber(stats.max)}</dd>
            <dt className="text-soft">Média</dt>
            <dd className="text-right">{formatNumber(stats.mean)}</dd>
            <dt className="text-soft">Mediana</dt>
            <dd className="text-right">{formatNumber(stats.median)}</dd>
            <dt className="text-soft">Desvio padrão</dt>
            <dd className="text-right">{formatNumber(stats.stdDev)}</dd>
          </dl>
        </div>
      )}
    </div>
  );
}

export function ColumnProfileTable({ columns }: ColumnProfileTableProps) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("index");
  const [expandedColumn, setExpandedColumn] = useState<string | null>(null);

  const filteredColumns = useMemo(() => {
    const term = query.trim().toLowerCase();
    const list = columns.filter(
      (col) =>
        col.name.toLowerCase().includes(term) ||
        TYPE_LABELS[col.inferredType].includes(term)
    );

    return list.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "completeness") return a.completeness - b.completeness;
      if (sortBy === "missingCount") return b.missingCount - a.missingCount;
      if (sortBy === "uniqueCount") return b.uniqueCount - a.uniqueCount;
      return a.index - b.index;
    });
  }, [columns, query, sortBy]);

  return (
    <section aria-labelledby="columns-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 id="columns-title" className="text-2xl font-semibold tracking-tight">
          Colunas
        </h3>
        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nome ou tipo"
            aria-label="Buscar coluna"
            className="field w-44"
          />
          <select
            aria-label="Ordenar colunas"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="field"
          >
            <option value="index">Ordem do arquivo</option>
            <option value="completeness">Menos preenchidas</option>
            <option value="missingCount">Mais ausentes</option>
            <option value="uniqueCount">Mais valores únicos</option>
            <option value="name">Nome</option>
          </select>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left">
          <thead className="text-soft text-sm">
            <tr className="border-line border-y">
              <th className="py-2 pr-3 font-normal">Coluna</th>
              <th className="px-3 py-2 font-normal">Tipo</th>
              <th className="px-3 py-2 text-right font-normal">Preenchida</th>
              <th className="px-3 py-2 text-right font-normal">Vazios</th>
              <th className="px-3 py-2 text-right font-normal">Nulos</th>
              <th className="px-3 py-2 text-right font-normal">Únicos</th>
              <th className="py-2 pl-3 text-right font-normal">Inválidos</th>
            </tr>
          </thead>
          <tbody>
            {filteredColumns.map((col) => {
              const isExpanded = expandedColumn === col.name;
              return (
                <Fragment key={col.name}>
                  <tr className="border-line hover:bg-wash border-b tabular-nums transition-colors">
                    <td className="py-2 pr-3">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedColumn(isExpanded ? null : col.name)}
                        className="hover:text-brand inline-flex items-center gap-1 align-middle font-semibold"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 10 10"
                          className={`text-soft mr-1 h-2.5 w-2.5 transition-transform duration-150 ${isExpanded ? "rotate-90" : ""}`}
                        >
                          <path d="M2 0l6 5-6 5z" fill="currentColor" />
                        </svg>
                        {col.name}
                      </button>
                    </td>
                    <td className="px-3 py-2">{TYPE_LABELS[col.inferredType]}</td>
                    <td className="px-3 py-2 text-right">{formatNumber(col.completeness)}%</td>
                    <td className="px-3 py-2 text-right">{formatNumber(col.emptyCount)}</td>
                    <td className="px-3 py-2 text-right">{formatNumber(col.nullLiteralCount)}</td>
                    <td className="px-3 py-2 text-right">{formatNumber(col.uniqueCount)}</td>
                    <td
                      className={`py-2 pl-3 text-right ${col.invalidTypeCount > 0 ? "text-bad font-semibold" : ""}`}
                    >
                      {formatNumber(col.invalidTypeCount)}
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="border-line bg-wash border-b">
                      <td colSpan={7} className="px-5 py-4">
                        <ColumnDetails column={col} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
        {filteredColumns.length === 0 && (
          <p className="text-soft py-4">Nenhuma coluna com esse nome ou tipo.</p>
        )}
      </div>
    </section>
  );
}
