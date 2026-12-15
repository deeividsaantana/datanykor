import { useRef, useState } from "react";
import { DEFAULT_MAX_FILE_SIZE_BYTES } from "@/core/parser";
import type { CsvParseOptions, DecimalSeparator } from "@/types/analysis";
import { formatBytes } from "@/utils";

interface CsvDropzoneProps {
  options: CsvParseOptions;
  isAnalyzing: boolean;
  error: string | null;
  onOptionsChange: (next: CsvParseOptions) => void;
  onFileSelected: (file: File) => void;
  onLoadSample: () => void;
}

export function CsvDropzone({
  options,
  isAnalyzing,
  error,
  onOptionsChange,
  onFileSelected,
  onLoadSample,
}: CsvDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onFileSelected(file);
  };

  return (
    <section aria-label="Escolher arquivo CSV">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded border-2 border-dashed px-5 py-8 sm:px-8 ${
          isDragging ? "border-brand bg-[#eef5f1]" : "bg-wash border-[#aeb4bb]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv,text/plain"
          aria-label="Selecionar arquivo CSV"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isAnalyzing}
            className="bg-brand hover:bg-brand-dark rounded px-5 py-2.5 font-semibold text-white disabled:opacity-60"
          >
            {isAnalyzing ? "Analisando…" : "Escolher arquivo CSV"}
          </button>
          <span>ou arraste para cá</span>
        </div>
        <p className="text-soft mt-3">
          Até {formatBytes(options.maxFileSizeBytes ?? DEFAULT_MAX_FILE_SIZE_BYTES)}. Sem arquivo
          por perto?{" "}
          <button type="button" onClick={onLoadSample} disabled={isAnalyzing} className="link">
            Use um exemplo
          </button>
          .
        </p>
      </div>

      {error && (
        <p role="alert" className="text-bad mt-3 font-semibold">
          {error}
        </p>
      )}

      <details className="mt-4">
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
    </section>
  );
}
