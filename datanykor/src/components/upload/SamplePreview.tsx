import { SAMPLE_CSV, SAMPLE_FILE_NAME } from "@/app/sample";

const [HEADERS = [], ...ROWS] = SAMPLE_CSV.split("\n").map((line) => line.split(","));

/** Notes by line of the file and column name. */
const NOTES: Record<string, string> = {
  "3:cidade": "grafia diferente",
  "4:email": "não é um e-mail",
  "4:valor": "nulo escrito como texto",
  "5:cidade": "espaço sobrando",
  "6:id": "repete a linha 3",
  "7:data_cadastro": "não é uma data",
  "8:email": "célula vazia",
};
const REPEATED_LINE = 6;
const EMPTY_COLUMN = "observacoes";

interface SamplePreviewProps {
  isAnalyzing: boolean;
  onLoadSample: () => void;
}

export function SamplePreview({ isAnalyzing, onLoadSample }: SamplePreviewProps) {
  return (
    <section aria-labelledby="sample-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 id="sample-title" className="text-lg font-semibold">
          {SAMPLE_FILE_NAME}, com os erros marcados
        </h3>
        <button type="button" onClick={onLoadSample} disabled={isAnalyzing} className="link">
          Abrir este exemplo
        </button>
      </div>

      <div
        role="region"
        aria-labelledby="sample-title"
        tabIndex={0}
        className="mt-3 overflow-x-auto border border-[#c3c8cd]"
      >
        <table className="sheet w-full text-left whitespace-nowrap">
          <thead className="bg-wash">
            <tr>
              <th className="w-10 text-right font-normal">1</th>
              {HEADERS.map((header) => (
                <th key={header} className="font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row, rowIndex) => {
              const line = rowIndex + 2;
              return (
                <tr key={line} className={line === REPEATED_LINE ? "bg-mark" : ""}>
                  <th className="bg-wash text-soft text-right font-normal tabular-nums">{line}</th>
                  {HEADERS.map((header, columnIndex) => {
                    if (header === EMPTY_COLUMN) {
                      return rowIndex === 0 ? (
                        <td key={header} rowSpan={ROWS.length} className="bg-mark text-warn">
                          coluna vazia
                        </td>
                      ) : null;
                    }
                    const note = NOTES[`${line}:${header}`];
                    return (
                      <td key={header} className={note ? "bg-mark" : ""}>
                        <span className="whitespace-pre">{row[columnIndex]}</span>
                        {note && <span className="text-warn block text-sm">{note}</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
