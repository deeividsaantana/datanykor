interface PreviewCell {
  value: string;
  problem?: string;
}

const HEADERS = ["nome", "email", "cidade", "valor"];

const LINE_NUMBERS = [2, 3, 4, 8];

const ROWS: PreviewCell[][] = [
  [
    { value: "Ana Silva" },
    { value: "ana@exemplo.com" },
    { value: "Sao Paulo" },
    { value: "1250.50" },
  ],
  [
    { value: "Bruno Costa" },
    { value: "bruno@exemplo.com" },
    { value: "sao paulo", problem: "grafia diferente" },
    { value: "890.00" },
  ],
  [
    { value: "Carla Dias" },
    { value: "email-invalido", problem: "não é um e-mail" },
    { value: "Rio de Janeiro" },
    { value: "N/A", problem: "sem valor" },
  ],
  [
    { value: "Fabio Lima" },
    { value: "", problem: "célula vazia" },
    { value: "Porto Alegre" },
    { value: "1500.00" },
  ],
];

export function SamplePreview() {
  return (
    <figure className="min-w-0">
      <div className="overflow-x-auto rounded-md border border-[#aebdb4] bg-white shadow-[0_18px_40px_-18px_rgb(13_45_30/0.45)]">
        <table className="text-ink w-full text-left whitespace-nowrap">
          <thead className="bg-wash text-soft">
            <tr>
              <th className="border-line border-r px-3 py-2.5">
                <span className="sr-only">Linha</span>
              </th>
              {HEADERS.map((header) => (
                <th key={header} className="px-3 py-2.5 font-medium">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row, rowIndex) => (
              <tr key={row[0]?.value} className="border-line border-t align-top">
                <td className="border-line text-soft bg-wash border-r px-3 py-3 text-right tabular-nums">
                  {LINE_NUMBERS[rowIndex]}
                </td>
                {row.map((cell, index) => (
                  <td
                    key={HEADERS[index]}
                    className={`px-3 py-3 ${cell.problem ? "bg-mark" : ""}`}
                  >
                    {cell.value}
                    {cell.problem && (
                      <span className="text-warn block text-sm">{cell.problem}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="text-deep-soft mt-3 text-sm">
        Parte do arquivo de exemplo e o que a análise encontra nele.
      </figcaption>
    </figure>
  );
}
