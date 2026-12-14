# TESTING.md — Estratégia de Testes do DataNykor

## Filosofia de Qualidade

Não perseguimos métricas artificiais de 100% de cobertura. Priorizamos **alta confiança onde o risco é real**:
- Precisão das regras do motor analítico (`src/core/`, `src/quality/`).
- Controles de privacidade e segurança (`scripts/check-no-network.mjs`, `src/exports/`).
- Fluxos críticos do usuário ponta a ponta (`tests/e2e/`).
- Regressões comprovadas por datasets sintéticos com anomalias conhecidas (`tests/fixtures/`).

## Pirâmide de Testes

| Camada | Ferramenta | Diretório | O que verifica |
| :--- | :--- | :--- | :--- |
| **Estático & Privacidade** | TypeScript + ESLint + Privacy Gate | `scripts/` | Tipos estritos, higiene de código e zero chamadas de rede no motor |
| **Unitário** | Vitest | `tests/unit/` | Parser, estatísticas, inferência de tipo, duplicidades, scoring e sanitização de exportação |
| **Integração & UI** | Vitest + Testing Library | `tests/integration/` | Pipeline completo `CSV -> Core -> Quality -> Score` e estados de componentes React |
| **E2E & Rede** | Playwright | `tests/e2e/` | Fluxo real no Chromium (upload → análise → filtros → exportação) + garantia de zero requisições externas |
| **Performance** | Vitest / scripts dedicados | `tests/integration/` | Comportamento previsível com datasets volumosos (ex.: 50k+ linhas) |

## Fixtures de Referência (Dados Sintéticos)

Todo dataset em `tests/fixtures/` deve ser **100% sintético** (nunca dados reais ou pessoais) e documentar exatamente quais problemas contém:
- `clean-basic.csv` — dataset limpo para detectar falsos positivos.
- `missing-and-empty.csv` — coluna 100% vazia, células vazias (`""`) e literais nulos (`NULL`, `N/A`).
- `duplicates-mixed.csv` — linhas duplicadas exatas e duplicidades parciais por coluna.
- `types-and-formats.csv` — datas inconsistentes, e-mails inválidos, números com `,` vs `.`.
- `malformed-and-injection.csv` — aspas quebradas, colunas extras/faltantes e payloads `=CMD(...)` / `<script>`.

## Comandos

```bash
# Verificação local obrigatória antes de abrir PR
npm run verify

# Rodar apenas testes unitários/integração em modo watch
npm run test:watch

# Rodar E2E (requer build prévio e Chromium instalado)
npm run build
npm run test:e2e
```
