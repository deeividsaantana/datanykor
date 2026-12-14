import { Fragment, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import type { ColumnProfile } from "@/types/analysis";

interface ColumnProfileTableProps {
  columns: ColumnProfile[];
}

type SortKey = "index" | "name" | "completeness" | "missingCount" | "uniqueCount";

export function ColumnProfileTable({ columns }: ColumnProfileTableProps) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("index");
  const [expandedColumn, setExpandedColumn] = useState<string | null>(null);

  const filteredColumns = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const list = normalized
      ? columns.filter(
          (col) =>
            col.name.toLowerCase().includes(normalized) ||
            col.inferredType.toLowerCase().includes(normalized)
        )
      : [...columns];

    list.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "completeness") return a.completeness - b.completeness;
      if (sortBy === "missingCount") return b.missingCount - a.missingCount;
      if (sortBy === "uniqueCount") return b.uniqueCount - a.uniqueCount;
      return a.index - b.index;
    });

    return list;
  }, [columns, query, sortBy]);

  return (
    <section
      aria-label="Perfil das colunas"
      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">
            Perfil Detalhado por Coluna
          </h3>
          <p className="text-xs text-slate-400">
            Clique em uma coluna para expandir estatísticas descritivas e valores mais frequentes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar coluna ou tipo..."
              aria-label="Buscar coluna"
              className="rounded-lg border border-slate-700 bg-slate-950 py-1.5 pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500"
            />
          </div>

          <select
            aria-label="Ordenar colunas"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
          >
            <option value="index">Ordem original</option>
            <option value="completeness">Menor completude</option>
            <option value="missingCount">Mais ausentes</option>
            <option value="uniqueCount">Mais únicos</option>
            <option value="name">Nome (A-Z)</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2.5 pr-3 font-medium">Coluna</th>
              <th className="px-3 py-2.5 font-medium">Tipo inferido</th>
              <th className="px-3 py-2.5 font-medium">Completude</th>
              <th className="px-3 py-2.5 text-right font-medium">Vazios</th>
              <th className="px-3 py-2.5 text-right font-medium">Nulos (texto)</th>
              <th className="px-3 py-2.5 text-right font-medium">Únicos</th>
              <th className="px-3 py-2.5 text-right font-medium">Inválidos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {filteredColumns.map((col) => {
              const isExpanded = expandedColumn === col.name;
              return (
                <Fragment key={col.name}>
                  <tr
                    onClick={() =>
                      setExpandedColumn(isExpanded ? null : col.name)
                    }
                    className="cursor-pointer transition hover:bg-slate-800/40"
                  >
                    <td className="py-3 pr-3 font-medium text-slate-100">
                      <span className="inline-flex items-center gap-1.5">
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                        )}
                        {col.name}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-sky-300">
                        {col.inferredType}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full ${
                              col.completeness >= 90
                                ? "bg-emerald-500"
                                : col.completeness >= 60
                                  ? "bg-amber-500"
                                  : "bg-rose-500"
                            }`}
                            style={{ width: `${col.completeness}%` }}
                          />
                        </div>
                        <span className="tabular-nums text-slate-300">
                          {col.completeness}%
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-300">
                      {col.emptyCount}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-300">
                      {col.nullLiteralCount}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-300">
                      {col.uniqueCount}
                    </td>
                    <td
                      className={`px-3 py-3 text-right tabular-nums font-medium ${
                        col.invalidTypeCount > 0 ? "text-rose-400" : "text-slate-400"
                      }`}
                    >
                      {col.invalidTypeCount}
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-slate-950/60">
                      <td colSpan={7} className="p-4">
                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                              Estatísticas Numéricas
                            </p>
                            {col.statistics ? (
                              <dl className="mt-2 grid grid-cols-5 gap-2 text-xs">
                                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                                  <dt className="text-slate-500">Mín</dt>
                                  <dd className="mt-0.5 font-mono text-slate-100">
                                    {col.statistics.min}
                                  </dd>
                                </div>
                                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                                  <dt className="text-slate-500">Máx</dt>
                                  <dd className="mt-0.5 font-mono text-slate-100">
                                    {col.statistics.max}
                                  </dd>
                                </div>
                                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                                  <dt className="text-slate-500">Média</dt>
                                  <dd className="mt-0.5 font-mono text-slate-100">
                                    {col.statistics.mean}
                                  </dd>
                                </div>
                                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                                  <dt className="text-slate-500">Mediana</dt>
                                  <dd className="mt-0.5 font-mono text-slate-100">
                                    {col.statistics.median}
                                  </dd>
                                </div>
                                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                                  <dt className="text-slate-500">Desv. Pad.</dt>
                                  <dd className="mt-0.5 font-mono text-slate-100">
                                    {col.statistics.stdDev}
                                  </dd>
                                </div>
                              </dl>
                            ) : (
                              <p className="mt-2 text-xs text-slate-500">
                                Não aplicável para colunas não numéricas.
                              </p>
                            )}
                          </div>

                          <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                              Valores Mais Frequentes (Top 5)
                            </p>
                            {col.topValues.length > 0 ? (
                              <ul className="mt-2 space-y-1.5">
                                {col.topValues.map((item) => (
                                  <li
                                    key={item.value}
                                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs"
                                  >
                                    <span className="truncate font-mono text-slate-200">
                                      {item.value}
                                    </span>
                                    <span className="shrink-0 text-slate-400 tabular-nums">
                                      {item.count} ({item.percentage}%)
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="mt-2 text-xs text-slate-500">
                                Nenhum valor preenchido nesta coluna.
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
