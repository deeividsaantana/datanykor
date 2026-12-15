interface PreviewCell {
  value: string;
  problem?: string;
}

const HEADERS = ["nome", "email", "cidade", "valor"];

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
      <div className="border-line overflow-x-auto rounded border">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-wash text-soft">
            <tr>
              {HEADERS.map((header) => (
                <th key={header} className="px-3 py-2 font-normal">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row[0]?.value} className="border-line border-t align-top">
                {row.map((cell, index) => (
                  <td
                    key={HEADERS[index]}
                    className={`px-3 py-2 ${cell.problem ? "bg-mark" : ""}`}
                  >
                    {cell.value}
                    {cell.problem && (
                      <span className="text-warn block text-xs">{cell.problem}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="text-soft mt-2 text-sm">
        Parte do arquivo de exemplo e o que a análise encontra nele.
      </figcaption>
    </figure>
  );
}
