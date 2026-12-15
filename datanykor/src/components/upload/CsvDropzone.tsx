import { useRef, useState } from "react";
import { formatBytes } from "@/utils";

interface CsvDropzoneProps {
  maxFileSizeBytes: number;
  isAnalyzing: boolean;
  error: string | null;
  onFileSelected: (file: File) => void;
}

export function CsvDropzone({
  maxFileSizeBytes,
  isAnalyzing,
  error,
  onFileSelected,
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
        className={`flex flex-wrap items-center gap-x-4 gap-y-3 rounded border border-dashed px-4 py-5 transition-colors sm:px-5 ${
          isDragging ? "border-brand bg-[#eef5f1]" : "border-[#8f979f]"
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
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isAnalyzing}
          className="btn-main disabled:opacity-60"
        >
          {isAnalyzing ? "Analisando…" : "Escolher arquivo CSV"}
        </button>
        <span>ou arraste para cá</span>
        <span className="text-soft sm:ml-auto">Até {formatBytes(maxFileSizeBytes)}</span>
      </div>

      {error && (
        <p role="alert" className="text-bad mt-3 font-semibold">
          {error}
        </p>
      )}
    </section>
  );
}
