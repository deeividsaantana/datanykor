# Changelog

Todas as alterações notáveis do **DataNykor** serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e este projeto segue [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [1.0.0] - 2026-12-14

### Added
- **Fundação e Governança (Sprint 0):**
  - Estrutura modular (`src/app`, `src/components`, `src/core`, `src/quality`, `src/workers`, `src/exports`, `src/types`, `src/utils`).
  - 10 Skills especializadas de governança multiagente em `.agents/skills/*/SKILL.md`.
  - Pipeline CI/CD em `.github/workflows/datanykor-ci.yml` (raiz do repositório) e `.github/workflows/ci.yml`, templates de Issues/PR e `CODEOWNERS`.
  - Documentação completa (`README.md`, `AGENTS.md`, `PROJECT_STATE.md`, `ROADMAP.md`, `CONTRIBUTING.md`, `SECURITY.md`, `ARCHITECTURE.md`, `DATA_PRIVACY.md`, `TESTING.md`, `DECISIONS.md`, ADRs 0001–0002 e `BACKLOG.md`).
- **CSV Engine & Worker (Sprint 1):**
  - Threat Model de arquivos CSV (`docs/security/THREAT_MODEL_CSV.md`).
  - Parser CSV com PapaParse, validação de opções com Zod v4, detecção automática de delimitador (`,`, `;`, `\t`, `|`), suporte a encoding (`UTF-8`, `ISO-8859-1`, `windows-1252`), separador decimal (`.` / `,`), remoção de BOM e avisos estruturais.
  - Execução isolada em Web Worker (`src/workers/csv.worker.ts`) com cancelamento e encerramento imediato para liberação de memória.
- **Data Quality Engine (Sprint 2):**
  - Analisadores puros de nulos/vazios, duplicidades exatas e por coluna, inferência de tipos/formatos (com regex lineares anti-ReDoS), estatísticas descritivas (`min`, `max`, `mean`, `median`, `stdDev`) e distribuição Top 5.
  - Regras rastreáveis por `ruleId` (`EMPTY_COLUMN`, `MISSING_VALUES`, `NULL_LITERAL_VALUES`, `EXACT_DUPLICATE_ROWS`, `TYPE_MISMATCH`, `MIXED_COLUMN_TYPE`, `INCONSISTENT_CASING`, `LEADING_TRAILING_WHITESPACE`, `PARSE_STRUCTURE_WARNING`).
  - `Quality Scorer` transparente com 4 dimensões ponderadas (`Completude 35%`, `Validade 30%`, `Unicidade 20%`, `Consistência 15%`).
- **Interface & Experiência (Sprint 3):**
  - Upload drag-and-drop com opções de parsing e botão de teste com CSV sintético.
  - Dashboard completo com Quality Score transparente, KPIs em grid hairline, gráficos Recharts, tabela expansível de perfil de colunas e painel filtrável de diagnósticos.
  - Sistema visual `sharp` voltado para ferramentas de engenharia (paleta obsidiana sem violeta, tipografia monospace tabular e micro-interações táteis).
- **Exportação Segura, Performance & Testes (Sprint 4):**
  - Exportação local em JSON, Markdown e CSV sanitizado contra CSV Formula Injection (CWE-1236).
  - Otimização de build Vite com `manualChunks` separando `vendor-react`, `vendor-charts`, `vendor-icons` e `vendor-data`.
  - Fixtures sintéticas (`tests/fixtures/`) e suites de testes unitários, integração, UI, performance (10.000 linhas) e E2E Playwright com verificação de zero requisições externas.

### Security
- Gate estático `scripts/check-no-network.mjs` (`npm run check:privacy`) bloqueando primitivas de rede nos módulos de dados.
- Headers de segurança e Content Security Policy restritiva (`connect-src 'none'`) em `vercel.json`.
- Atualização de `zod` para `^4.6.7` zerando vulnerabilidades de produção (`npm audit --omit=dev --audit-level=high`).
