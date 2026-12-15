import { useRef, useState } from "react";
import { formatBytes } from "@/utils";

interface CsvDropzoneProps {
  maxFileSizeBytes: number;
  isAnalyzing: boolean;
  error: string | null;
  onFileSelected: (file: File) => void;
  onLoadSample: () => void;
}

export function CsvDropzone({
  maxFileSizeBytes,
  isAnalyzing,
  error,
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
        className={`text-ink rounded-md border-2 border-dashed px-5 py-7 transition-colors sm:px-7 ${
          isDragging ? "border-[#f2b84b] bg-[#eef5f1]" : "border-[#9db5a7] bg-white"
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
            className="btn-main disabled:opacity-60"
          >
            {isAnalyzing ? "Analisando…" : "Escolher arquivo CSV"}
          </button>
          <span>ou arraste para cá</span>
        </div>
        <p className="text-soft mt-3">
          Até {formatBytes(maxFileSizeBytes)}. Sem arquivo
          por perto?{" "}
          <button type="button" onClick={onLoadSample} disabled={isAnalyzing} className="link">
            Use um exemplo
          </button>
          .
        </p>
      </div>

      {error && (
        <p role="alert" className="text-bad mt-3 rounded bg-white px-4 py-3 font-semibold">
          {error}
        </p>
      )}
    </section>
  );
}
