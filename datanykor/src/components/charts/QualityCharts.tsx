import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DatasetAnalysisResult } from "@/types/analysis";

interface QualityChartsProps {
  result: DatasetAnalysisResult;
}

export function QualityCharts({ result }: QualityChartsProps) {
  const completenessData = result.columns.slice(0, 15).map((col) => ({
    name: col.name.length > 14 ? `${col.name.slice(0, 13)}…` : col.name,
    completeness: col.completeness,
  }));

  const severityData = [
    {
      label: "Erros",
      count: result.findings.filter((f) => f.severity === "error").length,
      color: "#f43f5e",
    },
    {
      label: "Alertas",
      count: result.findings.filter((f) => f.severity === "warning").length,
      color: "#f59e0b",
    },
    {
      label: "Informativos",
      count: result.findings.filter((f) => f.severity === "info").length,
      color: "#38bdf8",
    },
  ];

  return (
    <section
      aria-label="Visualizações de qualidade"
      className="grid gap-4 lg:grid-cols-3"
    >
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Completude por Coluna (%)
            </h3>
            <p className="text-xs text-slate-400">
              Percentual de valores preenchidos (exibindo até 15 colunas)
            </p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={completenessData}
              margin={{ top: 8, right: 12, left: -12, bottom: 24 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="name"
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                angle={-20}
                textAnchor="end"
                interval={0}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#334155",
                  borderRadius: "0.75rem",
                  color: "#f8fafc",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="completeness" name="Completude (%)" radius={[6, 6, 0, 0]}>
                {completenessData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={
                      entry.completeness >= 90
                        ? "#10b981"
                        : entry.completeness >= 60
                          ? "#f59e0b"
                          : "#f43f5e"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-white">
            Achados por Severidade
          </h3>
          <p className="text-xs text-slate-400">
            Distribuição de regras disparadas
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={severityData}
              margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#334155",
                  borderRadius: "0.75rem",
                  color: "#f8fafc",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" name="Quantidade" radius={[6, 6, 0, 0]}>
                {severityData.map((entry) => (
                  <Cell key={entry.label} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
