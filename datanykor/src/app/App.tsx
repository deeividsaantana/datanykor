import { useCallback, useEffect, useRef, useState } from "react";
import { QualityCharts } from "@/components/charts/QualityCharts";
import { FindingsPanel } from "@/components/dashboard/FindingsPanel";
import { QualityScoreCard } from "@/components/dashboard/QualityScoreCard";
import { ResultHeader } from "@/components/dashboard/ResultHeader";
import { ColumnProfileTable } from "@/components/tables/ColumnProfileTable";
import { CsvDropzone } from "@/components/upload/CsvDropzone";
import { DEFAULT_MAX_FILE_SIZE_BYTES } from "@/core/parser";
import type { CsvParseOptions, DatasetAnalysisResult } from "@/types/analysis";
import { formatBytes } from "@/utils";
import { runCsvAnalysisInWorker } from "@/workers/analyzeCsvWorker";

const SAMPLE_CSV = [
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
      fileName: "exemplo.csv",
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
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      <header className="border-line flex flex-wrap items-baseline justify-between gap-2 border-b py-4">
        <h1 className="text-xl font-semibold">DataNykor</h1>
        <a href="https://github.com/deeividsaantana/datanykor" rel="noreferrer" className="link">
          Código no GitHub
        </a>
      </header>

      <main className="py-10">
        {result ? (
          <div className="space-y-12">
            <ResultHeader result={result} onReset={handleReset} />
            <QualityScoreCard score={result.score} />
            <FindingsPanel findings={result.findings} />
            <ColumnProfileTable columns={result.columns} />
            <QualityCharts result={result} />
          </div>
        ) : (
          <div className="max-w-[65ch]">
            <h2 className="text-3xl font-semibold text-balance">Seu CSV está em ordem?</h2>
            <p className="mt-3 text-lg">
              Escolha um arquivo para ver colunas vazias, linhas repetidas e valores fora do
              padrão. A análise roda no seu navegador e o arquivo não é enviado para nenhum
              servidor.
            </p>
          </div>
        )}

        <div className={result ? "mt-12" : "mt-8"}>
          <CsvDropzone
            options={options}
            isAnalyzing={isAnalyzing}
            error={error}
            onOptionsChange={handleOptionsChange}
            onFileSelected={handleFileSelected}
            onLoadSample={handleLoadSample}
          />
        </div>
      </main>

      <footer className="border-line text-soft border-t py-6">Feito por Deivid Santana.</footer>
    </div>
  );
}
