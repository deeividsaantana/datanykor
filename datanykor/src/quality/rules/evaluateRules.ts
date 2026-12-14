import type {
  ColumnProfile,
  CsvParseWarning,
  DataQualityFinding,
  DuplicateAnalysisResult,
} from "@/types/analysis";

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
      column: "(arquivo)",
      affectedRows: capRows(affectedRows),
      affectedCount: input.parseWarnings.length,
      description: `Foram encontrados ${input.parseWarnings.length} avisos estruturais durante o parsing (ex.: linhas com colunas excedentes/faltantes ou cabeçalhos vazios/duplicados).`,
      recommendation:
        "Verifique o delimitador selecionado, aspas não fechadas e a consistência de colunas no arquivo de origem.",
    });
  }

  // 2. Exact duplicate rows
  if (input.duplicates.exactDuplicateRowCount > 0 && input.rowCount > 0) {
    const dupRate = (input.duplicates.exactDuplicateRowCount / input.rowCount) * 100;
    pushFinding({
      ruleId: "EXACT_DUPLICATE_ROWS",
      severity: dupRate >= 5 ? "error" : "warning",
      column: "(dataset)",
      affectedRows: capRows(input.duplicates.exactDuplicateRowNumbers),
      affectedCount: input.duplicates.exactDuplicateRowCount,
      description: `${input.duplicates.exactDuplicateRowCount} linha(s) duplicada(s) exata(s) em ${input.duplicates.exactDuplicateRowGroups} grupo(s) (${dupRate.toFixed(1)}% do dataset).`,
      recommendation:
        "Revise a chave primária esperada e avalie a deduplicação antes de carregar os dados em relatórios ou sistemas.",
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
        description: `A coluna "${col.name}" está 100% vazia (${col.emptyCount} células vazias, ${col.nullLiteralCount} literais nulos).`,
        recommendation:
          "Confirme se a coluna é obsoleta ou se houve falha na extração antes de mantê-la no pipeline.",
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
        description: `A coluna "${col.name}" possui ${col.missingCount} valores ausentes (${missingRate.toFixed(1)}%): ${col.emptyCount} vazio(s) e ${col.nullLiteralCount} literal(is) nulo(s).`,
        recommendation:
          "Defina se a coluna é obrigatória e padronize o tratamento de campos ausentes na origem.",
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
        description: `A coluna "${col.name}" contém ${col.nullLiteralCount} literal(is) nulo(s) em texto (como NULL, N/A ou NaN).`,
        recommendation:
          "Padronize a representação de valores ausentes para evitar ambiguidade entre texto literal e campo vazio.",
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
        description: `A coluna "${col.name}" foi inferida como "${col.inferredType}", mas apresenta ${col.invalidTypeCount} valor(es) incompatível(is).`,
        recommendation:
          "Inspecione as linhas afetadas para corrigir formatação, separador decimal ou valores fora do domínio esperado.",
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
        description: `A coluna "${col.name}" mistura múltiplos tipos de dados sem predominância clara.`,
        recommendation:
          "Avalie se a coluna está misturando conceitos distintos ou formatos heterogêneos que precisam ser normalizados.",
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
        description: `A coluna "${col.name}" possui variações de maiúsculas/minúsculas para o mesmo texto em ${casingRows.length} ocorrência(s).`,
        recommendation:
          "Padronize a capitalização (ex.: Title Case ou uppercase) para evitar fragmentação em agrupamentos e filtros.",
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
        description: `A coluna "${col.name}" contém espaços em branco sobrando no início ou fim em ${whitespaceRows.length} célula(s).`,
        recommendation:
          "Aplique trim na etapa de ingestão para evitar falhas de comparação e chaves duplicadas aparentes.",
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
