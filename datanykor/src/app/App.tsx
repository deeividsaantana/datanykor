import { useCallback, useEffect, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { QualityCharts } from "@/components/charts/QualityCharts";
import { ExportToolbar } from "@/components/dashboard/ExportToolbar";
import { FindingsPanel } from "@/components/dashboard/FindingsPanel";
import { KpiSummaryGrid } from "@/components/dashboard/KpiSummaryGrid";
import { QualityScoreCard } from "@/components/dashboard/QualityScoreCard";
import { ColumnProfileTable } from "@/components/tables/ColumnProfileTable";
import { CsvDropzone } from "@/components/upload/CsvDropzone";
import { DEFAULT_MAX_FILE_SIZE_BYTES } from "@/core/parser";
import type { CsvParseOptions, DatasetAnalysisResult } from "@/types/analysis";
import { runCsvAnalysisInWorker } from "@/workers/analyzeCsvWorker";

const SAMPLE_SYNTHETIC_CSV = [
  "id,nome,email,cidade,valor,data_cadastro,observacoes",
  "1,Ana Silva,ana@exemplo.com,Sao Paulo,1250.50,2026-01-10,",
  "2,Bruno Costa,bruno@exemplo.com,sao paulo,890.00,2026-01-11,",
  "3,Carla Dias,email-invalido,Rio de Janeiro,N/A,2026-01-12,",
  "4,Daniel Souza,daniel@exemplo.com, Curitiba ,2100.75,2026-01-13,",
  "2,Bruno Costa,bruno@exemplo.com,sao paulo,890.00,2026-01-11,",
  "5,Elena Rocha,elena@exemplo.com,Belo Horizonte,450.25,data-errada,",
  "6,Fabio Lima,,Porto Alegre,1500.00,2026-01-15,",
].join("\n");

interface LoadedSource {
  fileName: string;
  fileSizeBytes: number;
  bytes: Uint8Array;
}

function decodeBytes(bytes: Uint8Array, encoding: string): string {
  const decoder = new TextDecoder(encoding, { fatal: false });
  return decoder.decode(bytes);
}

export function App() {
  const [options, setOptions] = useState<CsvParseOptions>({
    delimiter: "auto",
    encoding: "UTF-8",
    decimalSeparator: ".",
    hasHeader: true,
    maxFileSizeBytes: DEFAULT_MAX_FILE_SIZE_BYTES,
  });

  const [result, setResult] = useState<DatasetAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadedSourceRef = useRef<LoadedSource | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const executeAnalysis = useCallback(
    async (source: LoadedSource, activeOptions: CsvParseOptions) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsAnalyzing(true);
      setError(null);

      try {
        const content = decodeBytes(
          source.bytes,
          activeOptions.encoding ?? "UTF-8"
        );
        const analysis = await runCsvAnalysisInWorker(
          {
            fileName: source.fileName,
            fileSizeBytes: source.fileSizeBytes,
            content,
            options: activeOptions,
          },
          controller.signal
        );

        if (!controller.signal.aborted) {
          setResult(analysis);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Não foi possível analisar o arquivo CSV."
          );
          setResult(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsAnalyzing(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      loadedSourceRef.current = null;
    };
  }, []);

  const handleFileSelected = async (file: File) => {
    const maxBytes = options.maxFileSizeBytes ?? DEFAULT_MAX_FILE_SIZE_BYTES;
    if (file.size > maxBytes) {
      setError(
        `Arquivo muito grande (${(file.size / (1024 * 1024)).toFixed(1)} MB). Limite atual: ${(maxBytes / (1024 * 1024)).toFixed(0)} MB.`
      );
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const source: LoadedSource = {
        fileName: file.name,
        fileSizeBytes: file.size,
        bytes: new Uint8Array(buffer),
      };
      loadedSourceRef.current = source;
      await executeAnalysis(source, options);
    } catch {
      setError("Falha ao ler o arquivo localmente no navegador.");
    }
  };

  const handleLoadSample = async () => {
    const encoded = new TextEncoder().encode(SAMPLE_SYNTHETIC_CSV);
    const source: LoadedSource = {
      fileName: "exemplo_sintetico_datanykor.csv",
      fileSizeBytes: encoded.byteLength,
      bytes: encoded,
    };
    loadedSourceRef.current = source;
    await executeAnalysis(source, options);
  };

  const handleOptionsChange = (nextOptions: CsvParseOptions) => {
    setOptions(nextOptions);
    if (loadedSourceRef.current) {
      void executeAnalysis(loadedSourceRef.current, nextOptions);
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    loadedSourceRef.current = null;
    setResult(null);
    setError(null);
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              DataNykor
            </h1>
            <p className="text-xs text-slate-400">
              Análise automática de qualidade de dados CSV
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            100% Local • Zero Servidor
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <CsvDropzone
          options={options}
          isAnalyzing={isAnalyzing}
          error={error}
          onOptionsChange={handleOptionsChange}
          onFileSelected={handleFileSelected}
          onLoadSample={handleLoadSample}
        />

        {result && (
          <div className="space-y-6">
            <ExportToolbar result={result} onReset={handleReset} />
            <QualityScoreCard score={result.score} />
            <KpiSummaryGrid result={result} />
            <QualityCharts result={result} />
            <ColumnProfileTable columns={result.columns} />
            <FindingsPanel findings={result.findings} />
          </div>
        )}
      </main>
    </div>
  );
}
