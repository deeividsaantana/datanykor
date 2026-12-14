# PROJECT_STATE.md — Estado Atual do DataNykor

> Mantido pelo **AGENT 01 — Orchestrator**. Consulte este arquivo antes de iniciar qualquer tarefa.

## Fase Atual
- **Status geral:** Sprints 0 a 4 implementadas e validadas (`npm run verify` e `npm run test:e2e` 100% verdes).
- **Publicação:** adicionado em `datanykor/` no repositório `deeividsaantana/python` (branch `main`).

## Funcionalidades Concluídas
- [x] **Sprint 0 — Fundação:** 10 Skills em `.agents/skills/`, CI/CD em `.github/workflows/ci.yml`, templates de PR/Issues, `CODEOWNERS`, gate anti-rede (`scripts/check-no-network.mjs`), CSP de produção (`vercel.json`) e documentação completa.
- [x] **Sprint 1 — CSV Engine:** Threat Model (`docs/security/THREAT_MODEL_CSV.md`), parser CSV com PapaParse + Zod (`src/core/parser/`), detecção automática de delimitador, suporte a encoding/separador decimal, tratamento de registros malformados e execução isolada em Web Worker (`src/workers/csv.worker.ts`, `src/workers/analyzeCsvWorker.ts`).
- [x] **Sprint 2 — Data Quality Engine:** `Null Analyzer`, `Duplicate Analyzer`, `Type & Format Analyzer`, `Column Profiler & Statistics` (`src/core/`), regras rastreáveis com `ruleId` (`src/quality/rules/`) e `Quality Scorer` transparente com pesos (`src/quality/scoring/`).
- [x] **Sprint 3 — Interface & Experiência:** Upload drag-and-drop com opções de parsing e exemplo sintético, Quality Score transparente, KPIs, gráficos Recharts, tabela expansível de colunas com estatísticas/frequências e painel de diagnósticos filtrável (`src/components/`, `src/app/App.tsx`).
- [x] **Sprint 4 — Exportação, Testes & Documentação:** Exportação local segura em JSON, Markdown e CSV sanitizado contra CSV Formula Injection (`src/exports/`), fixtures sintéticas (`tests/fixtures/`), testes unitários, integração, UI, performance (10k linhas) e E2E Playwright (`tests/`).
- [x] **Verificação completa & commit inicial:** `npm install`, `npm run verify` (`typecheck`, `lint`, `check:privacy`, 18 testes Vitest e `build`) e `npm run test:e2e` (Playwright) executados e aprovados; código publicado em `deeividsaantana/python/datanykor/`.

## Funcionalidades Pendentes
- [ ] **Deploy estático:** configurar deploy estático apontando para o subdiretório `datanykor/` (Vercel / GitHub Pages).

## PRs em Andamento
- Nenhum PR aberto.

## Bloqueios Atuais
- Nenhum bloqueio ativo.

## Decisões Arquiteturais Registradas
- [ADR-0001](docs/decisions/ADR-0001-local-first-architecture-and-stack.md): Arquitetura estática client-side local-first e stack tecnológica.
- [ADR-0002](docs/decisions/ADR-0002-multi-agent-governance.md): Governança multiagente com 10 Skills independentes e revisão obrigatória.

## Próximas Entregas
1. Configurar deploy estático (Vercel / GitHub Pages) para `datanykor/`.
2. Evoluir itens do backlog em `docs/planning/BACKLOG.md`.
