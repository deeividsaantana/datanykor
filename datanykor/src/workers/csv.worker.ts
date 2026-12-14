import { analyzeCsvDataset } from "@/core/analyzeDataset";
import type { CsvWorkerRequest, CsvWorkerResponse } from "@/types/analysis";

self.onmessage = (event: MessageEvent<CsvWorkerRequest>) => {
  const message = event.data;
  if (!message || message.type !== "analyze") {
    return;
  }

  try {
    const result = analyzeCsvDataset(message.payload);
    const response: CsvWorkerResponse = {
      type: "result",
      requestId: message.requestId,
      payload: result,
    };
    self.postMessage(response);
  } catch (err) {
    const response: CsvWorkerResponse = {
      type: "error",
      requestId: message.requestId,
      error:
        err instanceof Error
          ? err.message
          : "Erro desconhecido ao processar o arquivo CSV.",
    };
    self.postMessage(response);
  }
};
