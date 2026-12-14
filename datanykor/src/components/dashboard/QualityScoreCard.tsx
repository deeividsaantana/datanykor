import type { QualityScoreBreakdown } from "@/types/analysis";

interface QualityScoreCardProps {
  score: QualityScoreBreakdown;
}

function getScoreTone(value: number): {
  text: string;
  bar: string;
  border: string;
  label: string;
} {
  if (value >= 85) {
    return {
      text: "text-emerald-400",
      bar: "bg-emerald-500",
      border: "border-emerald-500/35",
      label: "Alta qualidade",
    };
  }
  if (value >= 65) {
    return {
      text: "text-amber-400",
      bar: "bg-amber-500",
      border: "border-amber-500/35",
      label: "Atenção recomendada",
    };
  }
  return {
    text: "text-red-400",
    bar: "bg-red-500",
    border: "border-red-500/35",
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
      className="rounded-[6px] border border-[#22262E] bg-[#111317] p-6"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-5">
          <div
            className={`flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-[4px] border bg-[#0A0B0D] ${tone.border}`}
          >
            <span className={`font-mono text-3xl font-bold tracking-tight tabular-nums ${tone.text}`}>
              {score.overall}
            </span>
            <span className="font-mono text-[10px] tracking-[0.06em] text-[#68707E] uppercase">
              / 100
            </span>
          </div>
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.08em] text-[#68707E] uppercase">
              Quality Score Transparente
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-[-0.02em] text-[#F4F5F7]">
              {tone.label}
            </h2>
            <p className="mt-1 text-xs text-[#9BA3B0]">
              Nota ponderada pelas 4 dimensões abaixo — sem caixas-pretas.
            </p>
          </div>
        </div>

        <div className="grid flex-1 gap-px overflow-hidden rounded-[4px] border border-[#22262E] bg-[#22262E] sm:grid-cols-2 lg:max-w-2xl">
          {dimensions.map((dim) => {
            const dimTone = getScoreTone(dim.value);
            return (
              <div
                key={dim.key}
                className="bg-[#0E1014] p-3.5 transition-colors hover:bg-[#14171D]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-[#F4F5F7]">
                    {dim.label}{" "}
                    <span className="font-mono text-[11px] text-[#68707E]">
                      ({dim.weight}%)
                    </span>
                  </span>
                  <span className={`font-mono text-sm font-semibold tabular-nums ${dimTone.text}`}>
                    {dim.value}%
                  </span>
                </div>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-[1px] bg-[#22262E]">
                  <div
                    className={`h-full ${dimTone.bar}`}
                    style={{ width: `${Math.min(100, Math.max(0, dim.value))}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-[#68707E]">{dim.hint}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
