# PROJECT_STATE.md — Estado Atual do DataNykor

> Mantido pelo **AGENT 01 — Orchestrator**. Consulte este arquivo antes de iniciar qualquer tarefa.

## Fase Atual
- **Status geral:** Release `v1.0.0` concluída e validada (`npm run verify`, `npm run test:e2e` e GitHub Actions CI 100% verdes).
- **Publicação:** `datanykor/` na branch `main` de `deeividsaantana/python`, tag `v1.0.0`.

## Funcionalidades Concluídas
- [x] **Sprint 0 — Fundação:** 10 Skills em `.agents/skills/`, CI/CD em `.github/workflows/datanykor-ci.yml`, templates de PR/Issues, `CODEOWNERS`, gate anti-rede (`scripts/check-no-network.mjs`), CSP de produção (`vercel.json`) e documentação completa.
- [x] **Sprint 1 — CSV Engine:** Threat Model (`docs/security/THREAT_MODEL_CSV.md`), parser CSV com PapaParse + Zod v4 (`src/core/parser/`), detecção automática de delimitador, suporte a encoding/separador decimal, tratamento de registros malformados e execução isolada em Web Worker (`src/workers/csv.worker.ts`, `src/workers/analyzeCsvWorker.ts`).
- [x] **Sprint 2 — Data Quality Engine:** `Null Analyzer`, `Duplicate Analyzer`, `Type & Format Analyzer`, `Column Profiler & Statistics` (`src/core/`), regras rastreáveis com `ruleId` (`src/quality/rules/`) e `Quality Scorer` transparente com pesos (`src/quality/scoring/`).
- [x] **Sprint 3 — Interface & Experiência:** Upload drag-and-drop com opções de parsing e exemplo sintético, Quality Score transparente, KPIs hairline, gráficos Recharts, tabela expansível de colunas, painel filtrável de diagnósticos e redesign `sharp` developer-tool (`src/components/`, `src/app/App.tsx`).
- [x] **Sprint 4 — Exportação, Testes, Otimização & Release `v1.0.0`:** Exportação local segura em JSON, Markdown e CSV sanitizado (`src/exports/`), `manualChunks` no Vite, `npm audit --omit=dev` zerado, CI ativo no GitHub Actions e tag `v1.0.0`.

## Funcionalidades Pendentes
- [ ] **Deploy estático na Vercel (opcional):** importar `deeividsaantana/python` definindo Root Directory = `datanykor` (CSP já configurada em `datanykor/vercel.json`).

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
