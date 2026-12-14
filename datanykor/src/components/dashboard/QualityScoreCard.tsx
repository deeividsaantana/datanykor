import type { QualityScoreBreakdown } from "@/types/analysis";

interface QualityScoreCardProps {
  score: QualityScoreBreakdown;
}

function getScoreTone(value: number): {
  text: string;
  bar: string;
  label: string;
} {
  if (value >= 85) {
    return {
      text: "text-emerald-400",
      bar: "bg-emerald-500",
      label: "Alta qualidade",
    };
  }
  if (value >= 65) {
    return {
      text: "text-amber-400",
      bar: "bg-amber-500",
      label: "Atenção recomendada",
    };
  }
  return {
    text: "text-rose-400",
    bar: "bg-rose-500",
    label: "Qualidade crítica",
  };
}

export function QualityScoreCard({ score }: QualityScoreCardProps) {
  const tone = getScoreTone(score.overall);

  const dimensions = [
    {
      key: "completeness",
      label: "Completude",
      value: score.completeness,
      weight: Math.round(score.weights.completeness * 100),
      hint: "Média de preenchimento das colunas",
    },
    {
      key: "validity",
      label: "Validade",
      value: score.validity,
      weight: Math.round(score.weights.validity * 100),
      hint: "Aderência aos tipos inferidos e estrutura CSV",
    },
    {
      key: "uniqueness",
      label: "Unicidade",
      value: score.uniqueness,
      weight: Math.round(score.weights.uniqueness * 100),
      hint: "Ausência de linhas duplicadas exatas",
    },
    {
      key: "consistency",
      label: "Consistência",
      value: score.consistency,
      weight: Math.round(score.weights.consistency * 100),
      hint: "Padronização de caixa, espaços e tipos",
    },
  ];

  return (
    <section
      aria-label="Pontuação transparente de qualidade"
      className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-5">
          <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border border-slate-700 bg-slate-950">
            <span className={`text-3xl font-bold tabular-nums ${tone.text}`}>
              {score.overall}
            </span>
            <span className="text-[11px] text-slate-400">de 100</span>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Quality Score Transparente
            </p>
            <h2 className="mt-1 text-xl font-semibold text-white">{tone.label}</h2>
            <p className="mt-1 text-xs text-slate-400">
              Nota ponderada pelas 4 dimensões abaixo — sem caixas-pretas.
            </p>
          </div>
        </div>

        <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:max-w-2xl">
          {dimensions.map((dim) => {
            const dimTone = getScoreTone(dim.value);
            return (
              <div
                key={dim.key}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-slate-200">
                    {dim.label}{" "}
                    <span className="text-slate-500">({dim.weight}%)</span>
                  </span>
                  <span className={`text-sm font-semibold tabular-nums ${dimTone.text}`}>
                    {dim.value}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${dimTone.bar}`}
                    style={{ width: `${Math.min(100, Math.max(0, dim.value))}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">{dim.hint}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
