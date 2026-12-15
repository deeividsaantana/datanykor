import type { CsvParseOptions, DecimalSeparator } from "@/types/analysis";

interface ReadOptionsProps {
  options: CsvParseOptions;
  onOptionsChange: (next: CsvParseOptions) => void;
}

export function ReadOptions({ options, onOptionsChange }: ReadOptionsProps) {
  return (
    <details className="text-base">
      <summary className="w-fit cursor-pointer">Opções de leitura</summary>
      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-4">
        <label className="grid gap-1">
          Separador de colunas
          <select
            aria-label="Delimitador"
            value={options.delimiter ?? "auto"}
            onChange={(e) => onOptionsChange({ ...options, delimiter: e.target.value })}
            className="field"
          >
            <option value="auto">Detectar sozinho</option>
            <option value=",">Vírgula (,)</option>
            <option value=";">Ponto e vírgula (;)</option>
            <option value={"\t"}>Tabulação</option>
            <option value="|">Barra vertical (|)</option>
          </select>
        </label>
  
        <label className="grid gap-1">
          Codificação
          <select
            aria-label="Encoding"
            value={options.encoding ?? "UTF-8"}
            onChange={(e) => onOptionsChange({ ...options, encoding: e.target.value })}
            className="field"
          >
            <option value="UTF-8">UTF-8</option>
            <option value="ISO-8859-1">ISO-8859-1 (Latin-1)</option>
            <option value="windows-1252">Windows-1252</option>
          </select>
        </label>
  
        <label className="grid gap-1">
          Separador decimal
          <select
            aria-label="Separador decimal"
            value={options.decimalSeparator ?? "."}
            onChange={(e) =>
              onOptionsChange({
                ...options,
                decimalSeparator: e.target.value as DecimalSeparator,
              })
            }
            className="field"
          >
            <option value=".">Ponto (1234.56)</option>
            <option value=",">Vírgula (1234,56)</option>
          </select>
        </label>
  
        <label className="flex items-center gap-2 py-1.5">
          <input
            type="checkbox"
            checked={options.hasHeader ?? true}
            onChange={(e) => onOptionsChange({ ...options, hasHeader: e.target.checked })}
            className="accent-brand h-4 w-4"
          />
          A primeira linha tem os nomes das colunas
        </label>
      </div>
    </details>
  );
}
