import type { QualityScoreBreakdown } from "@/types/analysis";
import { formatNumber } from "@/utils";

interface QualityScoreCardProps {
  score: QualityScoreBreakdown;
}

function describeScore(value: number): string {
  if (value >= 85) return "O arquivo está em bom estado.";
  if (value >= 65) return "Dá para usar, mas vale corrigir os problemas abaixo.";
  return "Corrija os problemas abaixo antes de usar este arquivo.";
}

export function QualityScoreCard({ score }: QualityScoreCardProps) {
  const dimensions = [
    { key: "completeness", label: "Completude", hint: "células preenchidas" },
    { key: "validity", label: "Validade", hint: "valores no tipo esperado da coluna" },
    { key: "uniqueness", label: "Unicidade", hint: "linhas que não se repetem" },
    { key: "consistency", label: "Consistência", hint: "mesma grafia, sem espaços sobrando" },
  ] as const;

  return (
    <section
      aria-labelledby="score-title"
      className="grid gap-x-12 gap-y-6 md:grid-cols-[14rem_1fr]"
    >
      <div>
        <h3 id="score-title" className="text-xl font-semibold">
          Nota de qualidade
        </h3>
        <p className="mt-1 text-5xl font-semibold">
          {formatNumber(score.overall)}
          <span className="text-soft text-lg font-normal"> de 100</span>
        </p>
        <p className="text-soft mt-2">{describeScore(score.overall)}</p>
      </div>

      <table className="w-full self-start text-left">
        <thead className="text-soft text-sm">
          <tr className="border-line border-b">
            <th className="py-1.5 font-normal">Critério</th>
            <th className="px-3 py-1.5 text-right font-normal">Peso</th>
            <th className="py-1.5 text-right font-normal">Nota</th>
          </tr>
        </thead>
        <tbody>
          {dimensions.map(({ key, label, hint }) => (
            <tr key={key} className="border-line border-b">
              <td className="py-2">
                {label} <span className="text-soft block text-sm sm:inline">{hint}</span>
              </td>
              <td className="text-soft px-3 py-2 text-right tabular-nums">
                {Math.round(score.weights[key] * 100)}%
              </td>
              <td className="py-2 text-right font-semibold tabular-nums">
                {formatNumber(score[key])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
