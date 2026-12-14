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
    <section aria-label="Upload de arquivo CSV" className="space-y-3">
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
        className={`group cursor-pointer rounded-[6px] border border-dashed px-6 py-10 text-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
          isDragging
            ? "border-emerald-400 bg-emerald-500/[0.08]"
            : "border-[#323844] bg-[#111317] hover:border-[#4B5566] hover:bg-[#14171D]"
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

        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[4px] border border-[#2A303B] bg-[#16191F] text-emerald-400 transition-transform duration-150 group-hover:-translate-y-0.5">
          {isAnalyzing ? (
            <FileSpreadsheet className="h-5 w-5 animate-pulse" />
          ) : (
            <Upload className="h-5 w-5" />
          )}
        </div>

        <h2 className="mt-4 text-base font-semibold tracking-[-0.015em] text-[#F4F5F7]">
          {isAnalyzing
            ? "Analisando arquivo localmente..."
            : "Arraste um arquivo CSV aqui ou clique para selecionar"}
        </h2>
        <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-[#9BA3B0]">
          Diagnóstico automático de colunas vazias, dados ausentes, duplicidades,
          tipos incompatíveis, consistência e estatísticas descritivas.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 font-mono text-[11px] text-[#9BA3B0]">
          <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-emerald-500/25 bg-emerald-500/[0.08] px-2.5 py-1 text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero upload — 100% no seu navegador
          </span>
          <span className="rounded-[4px] border border-[#22262E] bg-[#0A0B0D] px-2.5 py-1 text-[#9BA3B0]">
            Limite padrão: {formatBytes(options.maxFileSizeBytes ?? DEFAULT_MAX_FILE_SIZE_BYTES)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#22262E] bg-[#111317] px-4 py-3">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label className="flex items-center gap-2 text-[#9BA3B0]">
            <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#68707E]">
              Delimitador
            </span>
            <select
              aria-label="Delimitador"
              value={options.delimiter ?? "auto"}
              onChange={(e) =>
                onOptionsChange({ ...options, delimiter: e.target.value })
              }
              className="rounded-[4px] border border-[#2A303B] bg-[#0A0B0D] px-2.5 py-1.5 font-mono text-xs text-[#F4F5F7] transition-colors hover:border-[#3E4656] focus:border-emerald-500 focus:outline-none"
            >
              <option value="auto">Automático</option>
              <option value=",">Vírgula (,)</option>
              <option value=";">Ponto e vírgula (;)</option>
              <option value={"\t"}>Tabulação (\t)</option>
              <option value="|">Pipe (|)</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-[#9BA3B0]">
            <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#68707E]">
              Encoding
            </span>
            <select
              aria-label="Encoding"
              value={options.encoding ?? "UTF-8"}
              onChange={(e) =>
                onOptionsChange({ ...options, encoding: e.target.value })
              }
              className="rounded-[4px] border border-[#2A303B] bg-[#0A0B0D] px-2.5 py-1.5 font-mono text-xs text-[#F4F5F7] transition-colors hover:border-[#3E4656] focus:border-emerald-500 focus:outline-none"
            >
              <option value="UTF-8">UTF-8</option>
              <option value="ISO-8859-1">ISO-8859-1 (Latin-1)</option>
              <option value="windows-1252">Windows-1252</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-[#9BA3B0]">
            <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-[#68707E]">
              Decimal
            </span>
            <select
              aria-label="Separador decimal"
              value={options.decimalSeparator ?? "."}
              onChange={(e) =>
                onOptionsChange({
                  ...options,
                  decimalSeparator: e.target.value as DecimalSeparator,
                })
              }
              className="rounded-[4px] border border-[#2A303B] bg-[#0A0B0D] px-2.5 py-1.5 font-mono text-xs text-[#F4F5F7] transition-colors hover:border-[#3E4656] focus:border-emerald-500 focus:outline-none"
            >
              <option value=".">Ponto (1234.56)</option>
              <option value=",">Vírgula (1234,56)</option>
            </select>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#9BA3B0] hover:text-[#F4F5F7]">
            <input
              type="checkbox"
              checked={options.hasHeader ?? true}
              onChange={(e) =>
                onOptionsChange({ ...options, hasHeader: e.target.checked })
              }
              className="h-3.5 w-3.5 rounded-[2px] border-[#323844] bg-[#0A0B0D] accent-emerald-500"
            />
            Primeira linha é cabeçalho
          </label>
        </div>

        <button
          type="button"
          onClick={onLoadSample}
          disabled={isAnalyzing}
          className="dn-btn inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:border-emerald-400/70 hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
          Testar com CSV sintético
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[4px] border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-200"
        >
          {error}
        </div>
      )}
    </section>
  );
}
