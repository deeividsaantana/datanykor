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
      className="rounded-[6px] border border-[#22262E] bg-[#111317] p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-[-0.01em] text-[#F4F5F7]">
            Perfil Detalhado por Coluna
          </h3>
          <p className="text-xs text-[#68707E]">
            Clique em uma coluna para expandir estatísticas descritivas e valores mais frequentes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#68707E]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar coluna ou tipo..."
              aria-label="Buscar coluna"
              className="rounded-[4px] border border-[#2A303B] bg-[#0A0B0D] py-1.5 pr-3 pl-8 text-xs text-[#F4F5F7] placeholder:text-[#68707E] focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Ordenar colunas"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="rounded-[4px] border border-[#2A303B] bg-[#0A0B0D] px-2.5 py-1.5 font-mono text-xs text-[#F4F5F7] focus:border-emerald-500 focus:outline-none"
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
            <tr className="border-b border-[#22262E] font-mono text-[11px] tracking-[0.04em] text-[#68707E] uppercase">
              <th className="py-2.5 pr-3 font-medium">Coluna</th>
              <th className="px-3 py-2.5 font-medium">Tipo inferido</th>
              <th className="px-3 py-2.5 font-medium">Completude</th>
              <th className="px-3 py-2.5 text-right font-medium">Vazios</th>
              <th className="px-3 py-2.5 text-right font-medium">Nulos (texto)</th>
              <th className="px-3 py-2.5 text-right font-medium">Únicos</th>
              <th className="px-3 py-2.5 text-right font-medium">Inválidos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1C2028]">
            {filteredColumns.map((col) => {
              const isExpanded = expandedColumn === col.name;
              return (
                <Fragment key={col.name}>
                  <tr
                    onClick={() =>
                      setExpandedColumn(isExpanded ? null : col.name)
                    }
                    className="cursor-pointer transition-colors hover:bg-[#16191F]"
                  >
                    <td className="py-3 pr-3 font-mono font-medium text-[#F4F5F7]">
                      <span className="inline-flex items-center gap-1.5">
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 text-[#68707E]" />
                        )}
                        {col.name}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="rounded-[3px] border border-[#2A303B] bg-[#0A0B0D] px-2 py-0.5 font-mono text-[11px] text-sky-300">
                        {col.inferredType}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1 w-20 overflow-hidden rounded-[1px] bg-[#22262E]">
                          <div
                            className={`h-full ${
                              col.completeness >= 90
                                ? "bg-emerald-500"
                                : col.completeness >= 60
                                  ? "bg-amber-500"
                                  : "bg-red-500"
                            }`}
                            style={{ width: `${col.completeness}%` }}
                          />
                        </div>
                        <span className="font-mono tabular-nums text-[#9BA3B0]">
                          {col.completeness}%
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-[#9BA3B0]">
                      {col.emptyCount}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-[#9BA3B0]">
                      {col.nullLiteralCount}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-[#9BA3B0]">
                      {col.uniqueCount}
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-mono tabular-nums font-medium ${
                        col.invalidTypeCount > 0 ? "text-red-400" : "text-[#68707E]"
                      }`}
                    >
                      {col.invalidTypeCount}
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-[#0A0B0D]">
                      <td colSpan={7} className="p-4">
                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <p className="font-mono text-[10px] font-semibold tracking-[0.08em] text-[#68707E] uppercase">
                              Estatísticas Numéricas
                            </p>
                            {col.statistics ? (
                              <dl className="mt-2 grid grid-cols-5 gap-px overflow-hidden rounded-[4px] border border-[#22262E] bg-[#22262E] text-xs">
                                <div className="bg-[#111317] p-2">
                                  <dt className="text-[10px] text-[#68707E]">Mín</dt>
                                  <dd className="mt-0.5 font-mono text-[#F4F5F7] tabular-nums">
                                    {col.statistics.min}
                                  </dd>
                                </div>
                                <div className="bg-[#111317] p-2">
                                  <dt className="text-[10px] text-[#68707E]">Máx</dt>
                                  <dd className="mt-0.5 font-mono text-[#F4F5F7] tabular-nums">
                                    {col.statistics.max}
                                  </dd>
                                </div>
                                <div className="bg-[#111317] p-2">
                                  <dt className="text-[10px] text-[#68707E]">Média</dt>
                                  <dd className="mt-0.5 font-mono text-[#F4F5F7] tabular-nums">
                                    {col.statistics.mean}
                                  </dd>
                                </div>
                                <div className="bg-[#111317] p-2">
                                  <dt className="text-[10px] text-[#68707E]">Mediana</dt>
                                  <dd className="mt-0.5 font-mono text-[#F4F5F7] tabular-nums">
                                    {col.statistics.median}
                                  </dd>
                                </div>
                                <div className="bg-[#111317] p-2">
                                  <dt className="text-[10px] text-[#68707E]">Desv. Pad.</dt>
                                  <dd className="mt-0.5 font-mono text-[#F4F5F7] tabular-nums">
                                    {col.statistics.stdDev}
                                  </dd>
                                </div>
                              </dl>
                            ) : (
                              <p className="mt-2 text-xs text-[#68707E]">
                                Não aplicável para colunas não numéricas.
                              </p>
                            )}
                          </div>

                          <div>
                            <p className="font-mono text-[10px] font-semibold tracking-[0.08em] text-[#68707E] uppercase">
                              Valores Mais Frequentes (Top 5)
                            </p>
                            {col.topValues.length > 0 ? (
                              <ul className="mt-2 divide-y divide-[#22262E] overflow-hidden rounded-[4px] border border-[#22262E] bg-[#111317]">
                                {col.topValues.map((item) => (
                                  <li
                                    key={item.value}
                                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs"
                                  >
                                    <span className="truncate font-mono text-[#F4F5F7]">
                                      {item.value}
                                    </span>
                                    <span className="shrink-0 font-mono text-[#9BA3B0] tabular-nums">
                                      {item.count} ({item.percentage}%)
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="mt-2 text-xs text-[#68707E]">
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
