# ARCHITECTURE.md — Arquitetura do DataNykor

## Visão Geral

O **DataNykor** é uma aplicação web estática **100% client-side** (sem backend, sem autenticação e sem banco de dados na v1). Todo arquivo CSV selecionado ou arrastado pelo usuário é lido e processado exclusivamente na memória do navegador, com processamento pesado isolado em **Web Worker**.

```
[Browser UI: React 19 + Tailwind 4 + Recharts]
   src/app/  &  src/components/
        |
        | (File / CsvParseOptions via postMessage)
        v
[Web Worker: Thread isolada]
   src/workers/csv.worker.ts
        |
        +---> [Core Data Engine: puro, sem React/DOM]
        |       src/core/ (parser, profiler, statistics, duplicates, validation)
        |
        +---> [Quality Engine: puro, sem React/DOM]
        |       src/quality/ (rules, scoring, findings)
        |
        +---> [Safe Exports: sanitização anti-formula injection]
                src/exports/
```

## Fronteiras e Invariantes Arquiteturais

1. **Desacoplamento total da UI:** `src/core/`, `src/quality/` e `src/exports/` nunca importam React, bibliotecas visuais ou APIs de DOM. Podem ser executados e testados diretamente em Node/Vitest ou Web Worker.
2. **Isolamento de rede:** `src/core/`, `src/quality/`, `src/workers/` e `src/exports/` são auditados pelo gate `npm run check:privacy` (`scripts/check-no-network.mjs`), que falha o CI se qualquer primitiva de rede aparecer.
3. **Contratos centralizados:** todos os tipos compartilhados entre UI, Worker, Core e Quality residem em `src/types/analysis.ts` e são mantidos pelo Architect.
4. **Imutabilidade dos dados:** o motor nunca modifica o arquivo original nem realiza correções silenciosas.

## Estrutura de Diretórios

```text
DataNykor/
├── .agents/skills/          # 10 Skills independentes (contratos multiagente)
├── .github/                 # CI/CD, templates de PR/Issues, CODEOWNERS
├── docs/
│   ├── architecture/        # Arquitetura geral
│   ├── decisions/           # ADRs (Architecture Decision Records)
│   ├── guides/              # Guias de testes e uso
│   ├── planning/            # Backlog técnico
│   └── security/            # Modelo de privacidade e threat models
├── scripts/
│   └── check-no-network.mjs # Gate estático anti-rede no motor de dados
├── src/
│   ├── app/                 # Shell principal e rotas
│   ├── components/          # UI (upload, dashboard, charts, tables)
│   ├── core/                # Parser, profiler, statistics, duplicates, validation
│   ├── quality/             # Regras de qualidade, scoring e findings
│   ├── workers/             # Web Worker de análise CSV
│   ├── exports/             # Exportação segura (anti CSV Formula Injection)
│   ├── types/               # Contratos TypeScript compartilhados
│   └── utils/               # Utilitários puros
└── tests/
    ├── unit/                # Testes unitários (Vitest)
    ├── integration/         # Testes de integração entre módulos
    ├── e2e/                 # Fluxos reais e verificação de rede (Playwright)
    └── fixtures/            # Datasets sintéticos com anomalias conhecidas
```

## Módulos do Motor Analítico (Sprints 1–2)

| Analisador | Camada | Responsabilidade |
| :--- | :--- | :--- |
| **CSV Parser** | `src/core/parser/` | Parsing com PapaParse, detecção de delimitador, encoding e separador decimal |
| **Null Analyzer** | `src/core/profiler/` | Diferenciar vazio (`""`), literais nulos (`null`, `N/A`, `NaN`) e colunas vazias |
| **Duplicate Analyzer** | `src/core/duplicates/` | Linhas duplicadas exatas e duplicidades por coluna |
| **Type & Format Analyzer** | `src/core/validation/` | Inferência de tipo e validação de datas, e-mails, telefones e números |
| **Column Profiler & Statistics** | `src/core/statistics/` | Min, max, média, mediana, desvio padrão, cardinalidade e frequência |
| **Consistency Analyzer** | `src/quality/rules/` | Variações de capitalização, espaços extras e formatos mistos |
| **Quality Scorer** | `src/quality/scoring/` | Pontuação transparente (0–100) com pesos e decomposição explícita |

## Regras Fundamentais de Análise

1. Não alterar o arquivo original.
2. Não corrigir dados automaticamente sem autorização explícita do usuário.
3. Não classificar valores legítimos como erros sem evidência objetiva.
4. Diferenciar campos vazios, literais nulos e valores inválidos.
5. Permitir configuração explícita de delimitador, encoding e separador decimal.
6. Registrar `ruleId` em todo diagnóstico gerado (`DataQualityFinding`).
7. Nunca exibir pontuação sem explicar sua composição (`QualityScoreBreakdown`).
