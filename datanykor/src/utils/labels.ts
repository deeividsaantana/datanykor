import type { FindingSeverity, InferredColumnType } from "@/types/analysis";

export const TYPE_LABELS: Record<InferredColumnType, string> = {
  empty: "vazia",
  string: "texto",
  number: "número",
  integer: "inteiro",
  boolean: "sim/não",
  date: "data",
  email: "e-mail",
  phone: "telefone",
  mixed: "misturado",
};

export const SEVERITY_LABELS: Record<FindingSeverity, string> = {
  error: "Erro",
  warning: "Alerta",
  info: "Aviso",
};
