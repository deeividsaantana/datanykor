import type { QualityScoreBreakdown } from "@/types/analysis";
import { formatNumber } from "@/utils";

interface QualityScoreCardProps {
  score: QualityScoreBreakdown;
}

const DIMENSIONS = [
  { key: "completeness", label: "Completude", hint: "células preenchidas" },
  { key: "validity", label: "Validade", hint: "valores no tipo esperado da coluna" },
  { key: "uniqueness", label: "Unicidade", hint: "linhas que não se repetem" },
  { key: "consistency", label: "Consistência", hint: "mesma grafia, sem espaços sobrando" },
] as const;

function describeScore(value: number): string {
  if (value >= 85) return "O arquivo está em bom estado.";
  if (value >= 65) return "Dá para usar, mas vale corrigir os problemas abaixo.";
  return "Corrija os problemas abaixo antes de usar este arquivo.";
}

export function QualityScoreCard({ score }: QualityScoreCardProps) {
  return (
    <section
      aria-labelledby="score-title"
      className="grid gap-x-14 gap-y-4 md:grid-cols-[16rem_minmax(0,1fr)]"
    >
      <div>
        <h3 id="score-title" className="text-2xl font-semibold tracking-tight">
          De onde vem a nota
        </h3>
        <p className="text-soft mt-2">{describeScore(score.overall)}</p>
      </div>

      <table className="w-full self-start text-left">
        <thead className="text-soft text-sm">
          <tr className="border-line border-b">
            <th className="py-1.5 font-normal">Critério</th>
            <th className="hidden w-1/3 py-1.5 sm:table-cell">
              <span className="sr-only">Gráfico</span>
            </th>
            <th className="px-3 py-1.5 text-right font-normal">Nota</th>
            <th className="py-1.5 text-right font-normal">Peso</th>
          </tr>
        </thead>
        <tbody>
          {DIMENSIONS.map(({ key, label, hint }) => (
            <tr key={key} className="border-line border-b">
              <td className="py-2.5 pr-4">
                <span className="font-medium">{label}</span>
                <span className="text-soft block text-sm">{hint}</span>
              </td>
              <td className="hidden sm:table-cell">
                <div className="h-2 bg-[#e6e9e7]">
                  <div className="bg-brand h-full" style={{ width: `${score[key]}%` }} />
                </div>
              </td>
              <td className="px-3 py-2.5 text-right text-lg font-semibold tabular-nums">
                {formatNumber(score[key])}
              </td>
              <td className="text-soft py-2.5 text-right tabular-nums">
                {Math.round(score.weights[key] * 100)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
