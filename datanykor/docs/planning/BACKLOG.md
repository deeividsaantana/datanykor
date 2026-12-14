# BACKLOG.md — Backlog Técnico do DataNykor

> Mantido por **AGENT 02 — Product Planner** e coordenado por **AGENT 01 — Orchestrator**.

## Legenda
- **Prioridade:** `P0` (crítico), `P1` (importante), `P2` (melhoria)
- **Status:** `DONE`, `READY`, `BLOCKED`, `TODO`

---

## Sprint 0 — Fundação de Engenharia
| ID | Prioridade | Domínio | Tarefa | Status |
| :--- | :--- | :--- | :--- | :--- |
| S0-01 | P0 | Architect | Estrutura modular de pastas e contratos (`src/types/analysis.ts`) | DONE |
| S0-02 | P0 | DevOps | Scaffold Vite + React 19 + TS strict + Tailwind 4 + Vitest + Playwright + ESLint | DONE |
| S0-03 | P0 | Orchestrator | Criar as 10 Skills completas em `.agents/skills/*/SKILL.md` | DONE |
| S0-04 | P0 | DevOps | Configurar `.github/workflows/ci.yml`, templates de PR/Issues e `CODEOWNERS` | DONE |
| S0-05 | P0 | Security | Gate estático anti-rede (`scripts/check-no-network.mjs`), CSP e anti-formula injection | DONE |
| S0-06 | P0 | Documentation | Documentação obrigatória (README, AGENTS, PROJECT_STATE, ROADMAP, ADRs, etc.) | DONE |

## Sprint 1 — CSV Engine
| ID | Prioridade | Domínio | Tarefa | Status |
| :--- | :--- | :--- | :--- | :--- |
| S1-01 | P0 | Security | Threat model de upload e parsing CSV (`docs/security/THREAT_MODEL_CSV.md`) | DONE |
| S1-02 | P0 | Data Engine | Parser CSV com PapaParse + schema Zod + detecção de delimitador | DONE |
| S1-03 | P0 | Data Engine | Tratamento de registros malformados, BOM, encoding e separador decimal | DONE |
| S1-04 | P0 | Data Engine | Execução em Web Worker (`src/workers/csv.worker.ts`) com cancelamento | DONE |
| S1-05 | P0 | Frontend | Componente de upload drag-and-drop com validação de limite de tamanho | DONE |
| S1-06 | P0 | QA Engineer | Fixtures sintéticas (`tests/fixtures/`) e testes unitários do parser | DONE |

## Sprint 2 — Data Quality Engine
| ID | Prioridade | Domínio | Tarefa | Status |
| :--- | :--- | :--- | :--- | :--- |
| S2-01 | P0 | Data Engine | `Null Analyzer` (vazio vs literal nulo vs coluna 100% vazia) | DONE |
| S2-02 | P0 | Data Engine | `Duplicate Analyzer` (linhas duplicadas exatas e duplicidade por coluna) | DONE |
| S2-03 | P0 | Data Engine | `Type & Format Analyzer` (número, data, e-mail, telefone, booleano, mixed) | DONE |
| S2-04 | P0 | Data Engine | `Column Profiler & Statistics` (min, max, média, mediana, stdDev, Top 5) | DONE |
| S2-05 | P0 | Quality Analyst | `Consistency Analyzer` + geração de `DataQualityFinding` com `ruleId` | DONE |
| S2-06 | P0 | Quality Analyst | `Quality Scorer` transparente com pesos e decomposição | DONE |
| S2-07 | P0 | QA Engineer | Testes de integração e precisão contra fixtures conhecidas | DONE |

## Sprint 3 — Interface & Experiência
| ID | Prioridade | Domínio | Tarefa | Status |
| :--- | :--- | :--- | :--- | :--- |
| S3-01 | P0 | Frontend | Dashboard de resumo (Score transparente + KPIs do dataset) | DONE |
| S3-02 | P0 | Frontend | Tabela de perfil de colunas com busca, ordenação e detalhes expansíveis | DONE |
| S3-03 | P0 | Frontend | Gráficos Recharts (completude por coluna, achados por severidade) | DONE |
| S3-04 | P0 | Frontend | Painel detalhado de problemas (`DataQualityFinding`) com filtros | DONE |
| S3-05 | P1 | Frontend | Opções de parsing (delimitador, encoding, decimal) e botão "Limpar memória" | DONE |

## Sprint 4 — Finalização, Segurança e Release v1.0
| ID | Prioridade | Domínio | Tarefa | Status |
| :--- | :--- | :--- | :--- | :--- |
| S4-01 | P0 | Security / Core | Exportação segura (JSON, Markdown e CSV sanitizado contra Formula Injection) | DONE |
| S4-02 | P0 | QA Engineer | Testes E2E (Playwright) com prova de zero requisições externas | DONE |
| S4-03 | P0 | QA Engineer | Teste de performance com CSV grande (10k linhas sintéticas) | DONE |
| S4-04 | P0 | Documentation | Revisão final de README, `PROJECT_STATE.md`, `ROADMAP.md` e `CHANGELOG.md` | DONE |
| S4-05 | P0 | Humano / DevOps | Rodar `npm install && npm run verify && npm run test:e2e`, CI, otimização de bundle e release `v1.0.0` | DONE |
