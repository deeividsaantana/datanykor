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
    <div className="flex min-h-[100dvh] flex-col bg-[#0A0B0D] text-[#F4F5F7]">
      <header className="sticky top-0 z-20 border-b border-[#22262E] bg-[#0A0B0D]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center rounded-[4px] border border-[#323844] bg-[#111317] font-mono text-xs font-bold tracking-tighter text-emerald-400"
            >
              DN
            </span>
            <div className="flex items-baseline gap-2.5">
              <h1 className="text-[15px] font-semibold tracking-[-0.02em] text-[#F4F5F7]">
                DataNykor
              </h1>
              <span className="hidden border-l border-[#22262E] pl-2.5 font-mono text-[11px] text-[#68707E] sm:inline">
                CSV Quality Engine
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-[4px] border border-emerald-500/25 bg-emerald-500/[0.08] px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>100% Local • Zero Servidor</span>
          </div>
        </div>
      </header>

      <main className="dn-grid-bg flex-1">
        <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
          {!result && (
            <section
              aria-label="Apresentação"
              className="dn-enter border-b border-[#22262E] pb-7 pt-2"
            >
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <p className="font-mono text-[11px] font-medium tracking-[0.08em] text-emerald-400 uppercase">
                    Auditoria determinística em Web Worker
                  </p>
                  <p className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] text-[#F4F5F7] sm:text-3xl">
                    Inspecione a qualidade de qualquer CSV antes de subir para produção.
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#9BA3B0]">
                    Detecta colunas vazias, literais nulos, linhas duplicadas, tipos incompatíveis e
                    estatísticas descritivas — com pontuação ponderada transparente e zero bytes
                    enviados para fora do navegador.
                  </p>
                </div>

                <dl className="grid w-full shrink-0 grid-cols-3 lg:w-auto divide-x divide-[#22262E] rounded-[4px] border border-[#22262E] bg-[#111317]">
                  <div className="px-4 py-2.5">
                    <dt className="font-mono text-[10px] tracking-[0.06em] text-[#68707E] uppercase">
                      Rede
                    </dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold text-[#F4F5F7] tabular-nums">
                      0 B
                    </dd>
                  </div>
                  <div className="px-4 py-2.5">
                    <dt className="font-mono text-[10px] tracking-[0.06em] text-[#68707E] uppercase">
                      Dimensões
                    </dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold text-[#F4F5F7] tabular-nums">
                      4 regras
                    </dd>
                  </div>
                  <div className="px-4 py-2.5">
                    <dt className="font-mono text-[10px] tracking-[0.06em] text-[#68707E] uppercase">
                      Exports
                    </dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold text-[#F4F5F7]">
                      JSON/MD/CSV
                    </dd>
                  </div>
                </dl>
              </div>
            </section>
          )}

          <div className="dn-enter-delay-1">
            <CsvDropzone
              options={options}
              isAnalyzing={isAnalyzing}
              error={error}
              onOptionsChange={handleOptionsChange}
              onFileSelected={handleFileSelected}
              onLoadSample={handleLoadSample}
            />
          </div>

          {isAnalyzing && !result && (
            <div
              role="status"
              aria-label="Analisando arquivo"
              className="animate-pulse space-y-4"
            >
              <div className="h-28 rounded-[4px] border border-[#22262E] bg-[#111317]" />
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-20 rounded-[4px] border border-[#22262E] bg-[#111317]" />
                ))}
              </div>
            </div>
          )}

          {result && (
            <div className="dn-enter space-y-6">
              <ExportToolbar result={result} onReset={handleReset} />
              <QualityScoreCard score={result.score} />
              <KpiSummaryGrid result={result} />
              <QualityCharts result={result} />
              <ColumnProfileTable columns={result.columns} />
              <FindingsPanel findings={result.findings} />
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-[#22262E] bg-[#0A0B0D]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-6 py-3 font-mono text-[11px] text-[#68707E]">
          <span>DataNykor • Processamento local isolado em Web Worker</span>
          <span>CSP connect-src &apos;none&apos; • Proteção anti-Formula Injection</span>
        </div>
      </footer>
    </div>
  );
}
