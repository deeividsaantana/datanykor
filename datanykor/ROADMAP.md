# ROADMAP.md — Planejamento de Entregas do DataNykor

## Sprint 0 — Fundação de Engenharia
- [x] Estrutura modular do repositório e stack (React 19, TypeScript, Vite, Tailwind CSS 4, Vitest, Playwright).
- [x] 10 Skills especializadas completas em `.agents/skills/`.
- [x] Workflow de CI (`.github/workflows/ci.yml`), templates de Issues/PR e `CODEOWNERS`.
- [x] Gate estático de privacidade (`npm run check:privacy`) e CSP restritiva.
- [x] Documentação base, ADRs iniciais e backlog técnico.

## Sprint 1 — CSV Engine
- [x] Threat model de upload e parsing CSV (`docs/security/THREAT_MODEL_CSV.md`).
- [x] Upload drag-and-drop e seleção de arquivo com limites defensivos de tamanho.
- [x] Parsing com PapaParse, detecção de delimitador (`,`, `;`, `\t`, `|`), suporte a encoding e separador decimal (`.` / `,`).
- [x] Tratamento explícito de registros malformados, BOM e cabeçalhos duplicados/vazios.
- [x] Execução assíncrona em Web Worker com cancelamento e limpeza de memória.

## Sprint 2 — Data Quality Engine
- [x] `Null Analyzer`: diferenciação entre vazio (`""`), literais nulos (`null`, `N/A`, `NaN`) e colunas 100% vazias.
- [x] `Duplicate Analyzer`: linhas duplicadas exatas e duplicidades por coluna.
- [x] `Type & Format Analyzer`: inferência de tipos e valores incompatíveis (regex lineares anti-ReDoS).
- [x] `Column Profiler & Statistics`: contagem, únicos, completude, min, max, média, mediana, desvio padrão e Top 5 valores.
- [x] `Consistency Analyzer` & `Quality Scorer`: nota geral (0–100) com decomposição explícita e findings rastreáveis por `ruleId`.

## Sprint 3 — Interface & Experiência
- [x] Fluxo de upload drag-and-drop + configurações rápidas de parsing + botão de CSV sintético.
- [x] Dashboard de resumo (Score transparente, cards de métricas, visão geral do arquivo).
- [x] Tabela de perfil por coluna com busca, ordenação e detalhes expansíveis de estatísticas/frequência.
- [x] Gráficos interativos (Recharts) de completude por coluna e achados por severidade.
- [x] Painel detalhado de problemas (`DataQualityFinding`) com filtros por severidade/coluna e recomendações.

## Sprint 4 — Finalização, Segurança e Release v1.0
- [x] Exportação local de relatório (JSON, Markdown e CSV sanitizado contra Formula Injection).
- [x] Fixtures sintéticas e suites de testes unitários, integração, UI, performance (10k linhas) e E2E Playwright (com prova de zero tráfego externo).
- [x] Documentação e `CHANGELOG.md` atualizados.
- [x] Execução de `npm run verify` + `npm run test:e2e`, otimização de bundle (`manualChunks`), CI ativo no GitHub Actions e release `v1.0.0`.
