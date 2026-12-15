import type {
  ColumnProfile,
  CsvParseWarning,
  DataQualityFinding,
  DuplicateAnalysisResult,
} from "@/types/analysis";
import { pluralize } from "@/utils";

export const WHOLE_FILE = "arquivo inteiro";
const MAX_STORED_AFFECTED_ROWS = 50;

export interface QualityRulesInput {
  rowCount: number;
  columns: ColumnProfile[];
  duplicates: DuplicateAnalysisResult;
  parseWarnings: CsvParseWarning[];
  invalidTypeRowsByColumn: Record<string, number[]>;
  missingRowsByColumn: Record<string, number[]>;
  nullLiteralRowsByColumn: Record<string, number[]>;
  whitespaceIssueRowsByColumn: Record<string, number[]>;
  casingIssueRowsByColumn: Record<string, number[]>;
}

function capRows(rows: number[]): number[] {
  return rows.slice(0, MAX_STORED_AFFECTED_ROWS);
}

export function evaluateQualityRules(
  input: QualityRulesInput
): DataQualityFinding[] {
  const findings: DataQualityFinding[] = [];
  let seq = 1;

  const pushFinding = (finding: Omit<DataQualityFinding, "id">) => {
    findings.push({
      id: `F-${String(seq).padStart(3, "0")}`,
      ...finding,
    });
    seq += 1;
  };

  // 1. Structural / parser warnings
  if (input.parseWarnings.length > 0) {
    const affectedRows = Array.from(
      new Set(input.parseWarnings.map((w) => w.row))
    ).sort((a, b) => a - b);

    pushFinding({
      ruleId: "PARSE_STRUCTURE_WARNING",
      severity: "warning",
      column: WHOLE_FILE,
      affectedRows: capRows(affectedRows),
      affectedCount: input.parseWarnings.length,
      description: `${pluralize(input.parseWarnings.length, "irregularidade", "irregularidades")} na estrutura, como linhas com colunas a mais ou a menos e cabeçalhos vazios ou repetidos.`,
      recommendation:
        "Confira o separador escolhido e se há aspas abertas sem fechar.",
    });
  }

  // 2. Exact duplicate rows
  if (input.duplicates.exactDuplicateRowCount > 0 && input.rowCount > 0) {
    const dupRate = (input.duplicates.exactDuplicateRowCount / input.rowCount) * 100;
    pushFinding({
      ruleId: "EXACT_DUPLICATE_ROWS",
      severity: dupRate >= 5 ? "error" : "warning",
      column: WHOLE_FILE,
      affectedRows: capRows(input.duplicates.exactDuplicateRowNumbers),
      affectedCount: input.duplicates.exactDuplicateRowCount,
      description: `${pluralize(input.duplicates.exactDuplicateRowCount, "linha é cópia exata", "linhas são cópias exatas")} de outra (${dupRate.toFixed(1).replace(".", ",")}% do arquivo).`,
      recommendation:
        "Remova as cópias antes de somar ou contar registros.",
    });
  }

  // 3. Column-level rules
  for (const col of input.columns) {
    const missingRows = input.missingRowsByColumn[col.name] ?? [];
    const nullLiteralRows = input.nullLiteralRowsByColumn[col.name] ?? [];
    const invalidTypeRows = input.invalidTypeRowsByColumn[col.name] ?? [];
    const whitespaceRows = input.whitespaceIssueRowsByColumn[col.name] ?? [];
    const casingRows = input.casingIssueRowsByColumn[col.name] ?? [];

    // 3a. Completely empty column
    if (input.rowCount > 0 && col.missingCount === input.rowCount) {
      pushFinding({
        ruleId: "EMPTY_COLUMN",
        severity: "error",
        column: col.name,
        affectedRows: capRows(missingRows),
        affectedCount: col.missingCount,
        description: `A coluna "${col.name}" não tem nenhum valor.`,
        recommendation:
          "Veja se a exportação falhou ou se a coluna pode ser removida.",
      });
      continue;
    }

    // 3b. Missing values (empty + null literals)
    if (col.missingCount > 0 && input.rowCount > 0) {
      const missingRate = (col.missingCount / input.rowCount) * 100;
      pushFinding({
        ruleId: "MISSING_VALUES",
        severity: missingRate >= 30 ? "error" : "warning",
        column: col.name,
        affectedRows: capRows(missingRows),
        affectedCount: col.missingCount,
        description: `Na coluna "${col.name}", ${pluralize(col.missingCount, "célula está", "células estão")} sem valor (${missingRate.toFixed(1).replace(".", ",")}%).`,
        recommendation:
          "Se a coluna for obrigatória, complete os dados na origem.",
      });
    }

    // 3c. Explicit null literals (e.g. NULL, N/A)
    if (col.nullLiteralCount > 0) {
      pushFinding({
        ruleId: "NULL_LITERAL_VALUES",
        severity: "info",
        column: col.name,
        affectedRows: capRows(nullLiteralRows),
        affectedCount: col.nullLiteralCount,
        description: `Na coluna "${col.name}", ${pluralize(col.nullLiteralCount, "célula usa", "células usam")} um texto como NULL, N/A ou NaN no lugar do valor.`,
        recommendation:
          "Deixe a célula vazia para não confundir com texto de verdade.",
      });
    }

    // 3d. Type mismatch against dominant inferred type
    if (col.invalidTypeCount > 0) {
      pushFinding({
        ruleId: "TYPE_MISMATCH",
        severity: "error",
        column: col.name,
        affectedRows: capRows(invalidTypeRows),
        affectedCount: col.invalidTypeCount,
        description: `Na coluna "${col.name}", ${pluralize(col.invalidTypeCount, "valor não segue", "valores não seguem")} o formato dos demais.`,
        recommendation:
          ["number", "integer"].includes(col.inferredType)
            ? "Corrija os valores e confira o separador decimal nas opções de leitura."
            : "Corrija os valores nas linhas indicadas.",
      });
    }

    // 3e. Mixed types without clear dominance
    if (col.inferredType === "mixed") {
      pushFinding({
        ruleId: "MIXED_COLUMN_TYPE",
        severity: "warning",
        column: col.name,
        affectedRows: [],
        affectedCount: col.nonMissingCount,
        description: `A coluna "${col.name}" mistura tipos diferentes, como números e texto.`,
        recommendation:
          "Separe em mais de uma coluna ou escolha um formato só.",
      });
    }

    // 3f. Inconsistent casing
    if (casingRows.length > 0) {
      pushFinding({
        ruleId: "INCONSISTENT_CASING",
        severity: "warning",
        column: col.name,
        affectedRows: capRows(casingRows),
        affectedCount: casingRows.length,
        description: `Na coluna "${col.name}", o mesmo texto aparece com maiúsculas e minúsculas diferentes em ${pluralize(casingRows.length, "linha", "linhas")}.`,
        recommendation:
          "Escolha uma grafia só, senão filtros e agrupamentos contam como valores diferentes.",
      });
    }

    // 3g. Leading/trailing whitespace
    if (whitespaceRows.length > 0) {
      pushFinding({
        ruleId: "LEADING_TRAILING_WHITESPACE",
        severity: "info",
        column: col.name,
        affectedRows: capRows(whitespaceRows),
        affectedCount: whitespaceRows.length,
        description: `Na coluna "${col.name}", ${pluralize(whitespaceRows.length, "célula tem", "células têm")} espaço no começo ou no fim.`,
        recommendation:
          "Remova esses espaços para as buscas e comparações funcionarem.",
      });
    }
  }

  const severityRank = { error: 0, warning: 1, info: 2 };
  findings.sort(
    (a, b) =>
      severityRank[a.severity] - severityRank[b.severity] ||
      b.affectedCount - a.affectedCount
  );

  return findings;
}
