import { useRef, useState } from "react";
import { FileSpreadsheet, ShieldCheck, Sparkles, Upload } from "lucide-react";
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
    if (!file) return;
    onFileSelected(file);
  };

  return (
    <section aria-label="Upload de arquivo CSV" className="space-y-6">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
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
        className={`group cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
          isDragging
            ? "border-emerald-400 bg-emerald-500/10"
            : "border-slate-700 bg-slate-900/60 hover:border-slate-500 hover:bg-slate-900/90"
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

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800/80 text-emerald-400">
          {isAnalyzing ? (
            <FileSpreadsheet className="h-7 w-7 animate-pulse" />
          ) : (
            <Upload className="h-7 w-7" />
          )}
        </div>

        <h2 className="mt-4 text-xl font-semibold text-white">
          {isAnalyzing
            ? "Analisando arquivo localmente..."
            : "Arraste um arquivo CSV aqui ou clique para selecionar"}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
          Diagnóstico automático de colunas vazias, dados ausentes, duplicidades,
          tipos incompatíveis, consistência e estatísticas descritivas.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero upload — 100% no seu navegador
          </span>
          <span className="rounded-full border border-slate-700 px-3 py-1">
            Limite padrão: {formatBytes(options.maxFileSizeBytes ?? DEFAULT_MAX_FILE_SIZE_BYTES)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label className="flex items-center gap-2 text-slate-300">
            <span className="text-xs font-medium text-slate-400">Delimitador</span>
            <select
              aria-label="Delimitador"
              value={options.delimiter ?? "auto"}
              onChange={(e) =>
                onOptionsChange({ ...options, delimiter: e.target.value })
              }
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            >
              <option value="auto">Automático</option>
              <option value=",">Vírgula (,)</option>
              <option value=";">Ponto e vírgula (;)</option>
              <option value={"\t"}>Tabulação (\t)</option>
              <option value="|">Pipe (|)</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-slate-300">
            <span className="text-xs font-medium text-slate-400">Encoding</span>
            <select
              aria-label="Encoding"
              value={options.encoding ?? "UTF-8"}
              onChange={(e) =>
                onOptionsChange({ ...options, encoding: e.target.value })
              }
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            >
              <option value="UTF-8">UTF-8</option>
              <option value="ISO-8859-1">ISO-8859-1 (Latin-1)</option>
              <option value="windows-1252">Windows-1252</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-slate-300">
            <span className="text-xs font-medium text-slate-400">Decimal</span>
            <select
              aria-label="Separador decimal"
              value={options.decimalSeparator ?? "."}
              onChange={(e) =>
                onOptionsChange({
                  ...options,
                  decimalSeparator: e.target.value as DecimalSeparator,
                })
              }
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            >
              <option value=".">Ponto (1234.56)</option>
              <option value=",">Vírgula (1234,56)</option>
            </select>
          </label>

          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={options.hasHeader ?? true}
              onChange={(e) =>
                onOptionsChange({ ...options, hasHeader: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-700 bg-slate-950 accent-emerald-500"
            />
            Primeira linha é cabeçalho
          </label>
        </div>

        <button
          type="button"
          onClick={onLoadSample}
          disabled={isAnalyzing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:border-emerald-500/50 hover:bg-slate-700 disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
          Testar com CSV sintético
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}
    </section>
  );
}
