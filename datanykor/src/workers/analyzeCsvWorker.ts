import { analyzeCsvDataset } from "@/core/analyzeDataset";
import type {
  AnalyzeCsvInput,
  CsvWorkerRequest,
  CsvWorkerResponse,
  DatasetAnalysisResult,
} from "@/types/analysis";

/**
 * Executes CSV analysis inside an isolated Web Worker when available,
 * terminating the worker right after completion to release memory immediately.
 * Falls back to synchronous local execution in environments without Worker support (e.g. jsdom).
 */
export function runCsvAnalysisInWorker(
  input: AnalyzeCsvInput,
  signal?: AbortSignal
): Promise<DatasetAnalysisResult> {
  if (typeof Worker === "undefined") {
    return Promise.resolve().then(() => analyzeCsvDataset(input));
  }

  return new Promise<DatasetAnalysisResult>((resolve, reject) => {
    const worker = new Worker(new URL("./csv.worker.ts", import.meta.url), {
      type: "module",
    });

    const requestId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;

    const cleanup = () => {
      worker.terminate();
      signal?.removeEventListener("abort", onAbort);
    };

    const onAbort = () => {
      cleanup();
      reject(new Error("Análise cancelada pelo usuário."));
    };

    if (signal?.aborted) {
      onAbort();
      return;
    }

    signal?.addEventListener("abort", onAbort, { once: true });

    worker.onmessage = (event: MessageEvent<CsvWorkerResponse>) => {
      const response = event.data;
      if (!response || response.requestId !== requestId) return;

      cleanup();
      if (response.type === "result") {
        resolve(response.payload);
      } else {
        reject(new Error(response.error));
      }
    };

    worker.onerror = (event) => {
      cleanup();
      reject(
        new Error(event.message || "Falha inesperada no Web Worker de análise CSV.")
      );
    };

    const request: CsvWorkerRequest = {
      type: "analyze",
      requestId,
      payload: input,
    };

    worker.postMessage(request);
  });
}
