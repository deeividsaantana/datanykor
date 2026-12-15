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
      color: "#EF4444",
    },
    {
      label: "Alertas",
      count: result.findings.filter((f) => f.severity === "warning").length,
      color: "#F59E0B",
    },
    {
      label: "Informativos",
      count: result.findings.filter((f) => f.severity === "info").length,
      color: "#38BDF8",
    },
  ];

  const tooltipStyle = {
    backgroundColor: "#0A0B0D",
    borderColor: "#323844",
    borderRadius: "4px",
    color: "#F4F5F7",
    fontSize: "12px",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  };

  return (
    <section
      aria-label="Visualizações de qualidade"
      className="grid gap-4 lg:grid-cols-3"
    >
      <div className="rounded-[6px] border border-[#22262E] bg-[#111317] p-5 lg:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold tracking-[-0.01em] text-[#F4F5F7]">
              Completude por Coluna (%)
            </h3>
            <p className="text-xs text-[#68707E]">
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
              <CartesianGrid strokeDasharray="2 4" stroke="#1E222B" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: "#9BA3B0", fontSize: 11 }}
                axisLine={{ stroke: "#22262E" }}
                tickLine={false}
                angle={-20}
                textAnchor="end"
                interval={0}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "#68707E", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: "#F4F5F7" }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="completeness" name="Completude (%)" radius={[2, 2, 0, 0]}>
                {completenessData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={
                      entry.completeness >= 90
                        ? "#10B981"
                        : entry.completeness >= 60
                          ? "#F59E0B"
                          : "#EF4444"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-[6px] border border-[#22262E] bg-[#111317] p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold tracking-[-0.01em] text-[#F4F5F7]">
            Achados por Severidade
          </h3>
          <p className="text-xs text-[#68707E]">
            Distribuição de regras disparadas
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={severityData}
              margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="2 4" stroke="#1E222B" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#9BA3B0", fontSize: 11 }}
                axisLine={{ stroke: "#22262E" }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#68707E", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: "#F4F5F7" }} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="count" name="Quantidade" radius={[2, 2, 0, 0]}>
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
