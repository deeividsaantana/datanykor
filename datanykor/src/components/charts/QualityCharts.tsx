import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DatasetAnalysisResult } from "@/types/analysis";
import { formatNumber } from "@/utils";

interface QualityChartsProps {
  result: DatasetAnalysisResult;
}

const MAX_COLUMNS = 15;

export function QualityCharts({ result }: QualityChartsProps) {
  const data = [...result.columns]
    .sort((a, b) => a.completeness - b.completeness)
    .slice(0, MAX_COLUMNS)
    .map((col) => ({
      name: col.name.length > 18 ? `${col.name.slice(0, 17)}…` : col.name,
      completeness: col.completeness,
    }));

  return (
    <section aria-labelledby="chart-title">
      <h3 id="chart-title" className="text-2xl font-semibold tracking-tight">
        Quanto cada coluna está preenchida
      </h3>
      {result.columns.length > MAX_COLUMNS && (
        <p className="text-soft">As {MAX_COLUMNS} colunas com mais células vazias.</p>
      )}
      <div className="mt-4 w-full" style={{ height: data.length * 32 + 36 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
            <XAxis
              type="number"
              domain={[0, 100]}
              ticks={[0, 50, 100]}
              tickFormatter={(value: number) => `${value}%`}
              tick={{ fill: "#555c64", fontSize: 14 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={130}
              interval={0}
              tick={{ fill: "#1d2125", fontSize: 14 }}
              axisLine={{ stroke: "#aeb4bb" }}
              tickLine={false}
            />
            <Tooltip
              formatter={(value) => [`${formatNumber(Number(value))}%`, "Preenchida"]}
              itemStyle={{ color: "#1d2125" }}
              cursor={{ fill: "#f5f6f7" }}
            />
            <Bar dataKey="completeness" fill="#1c6b45" barSize={16} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
