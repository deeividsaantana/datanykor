import { useCallback, useEffect, useRef, useState } from "react";
import { SAMPLE_CSV, SAMPLE_FILE_NAME } from "@/app/sample";
import { QualityCharts } from "@/components/charts/QualityCharts";
import { FindingsPanel } from "@/components/dashboard/FindingsPanel";
import { QualityScoreCard } from "@/components/dashboard/QualityScoreCard";
import { ResultHeader } from "@/components/dashboard/ResultHeader";
import { ColumnProfileTable } from "@/components/tables/ColumnProfileTable";
import { CsvDropzone } from "@/components/upload/CsvDropzone";
import { ReadOptions } from "@/components/upload/ReadOptions";
import { SamplePreview } from "@/components/upload/SamplePreview";
import { DEFAULT_MAX_FILE_SIZE_BYTES } from "@/core/parser";
import type { CsvParseOptions, DatasetAnalysisResult } from "@/types/analysis";
import { formatBytes } from "@/utils";
import { runCsvAnalysisInWorker } from "@/workers/analyzeCsvWorker";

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
              : "Não deu para analisar este arquivo. Confira se ele é um CSV."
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
        `O arquivo tem ${formatBytes(file.size)} e o limite é ${formatBytes(maxBytes)}.`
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
      setError("Não deu para abrir o arquivo. Tente escolher de novo.");
    }
  };

  const handleLoadSample = async () => {
    const encoded = new TextEncoder().encode(SAMPLE_CSV);
    const source: LoadedSource = {
      fileName: SAMPLE_FILE_NAME,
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

  const readOptions = <ReadOptions options={options} onOptionsChange={handleOptionsChange} />;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-line border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="" width={28} height={28} />
            <h1 className="text-lg font-semibold">DataNykor</h1>
          </div>
          <a href="https://github.com/deeividsaantana/datanykor" rel="noreferrer" className="link">
            Código no GitHub
          </a>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        {result ? (
          <div className="space-y-12">
            <div className="space-y-4">
              <ResultHeader result={result} onReset={handleReset} />
              {readOptions}
            </div>
            <QualityScoreCard score={result.score} />
            <FindingsPanel findings={result.findings} />
            <ColumnProfileTable columns={result.columns} />
            <QualityCharts result={result} />
          </div>
        ) : (
          <div className="grid items-start gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:pt-8">
            <div className="space-y-6">
              <div>
                <h2 className="text-4xl font-semibold text-balance">
                  Encontre os erros do seu CSV antes de usar os dados
                </h2>
                <p className="mt-4 max-w-[55ch] text-lg">
                  Veja colunas vazias, linhas repetidas e valores fora do padrão. A análise roda
                  no seu navegador e o arquivo não é enviado para nenhum servidor.
                </p>
              </div>
              <CsvDropzone
                maxFileSizeBytes={options.maxFileSizeBytes ?? DEFAULT_MAX_FILE_SIZE_BYTES}
                isAnalyzing={isAnalyzing}
                error={error}
                onFileSelected={handleFileSelected}
                onLoadSample={handleLoadSample}
              />
              {readOptions}
            </div>
            <SamplePreview />
          </div>
        )}
      </main>

      <footer className="border-line text-soft border-t">
        <p className="mx-auto max-w-6xl px-4 py-5 text-sm sm:px-6">Feito por Deivid Santana</p>
      </footer>
    </div>
  );
}
