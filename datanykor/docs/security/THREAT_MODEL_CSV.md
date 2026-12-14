# THREAT_MODEL_CSV.md — Threat Model de Upload e Parsing CSV

- **Responsável:** AGENT 07 — Security & Privacy
- **Escopo:** Upload de arquivo local (`File`), decodificação (`TextDecoder`), parsing CSV (`PapaParse`), Web Worker (`csv.worker.ts`) e exportação (`src/exports/`).

## Superfícies de Ataque Analisadas

| ID | Ameaça (STRIDE) | Vetor | Severidade | Mitigação Implementada |
| :--- | :--- | :--- | :--- | :--- |
| TM-01 | **Exfiltração de Dados (Information Disclosure)** | Envio acidental de CSV via `fetch`, `XHR` ou telemetria de biblioteca | Critical | Gate estático `scripts/check-no-network.mjs` no CI + CSP `connect-src 'none'` em produção + assertiva de rede nos testes E2E |
| TM-02 | **XSS via Célula CSV (Tampering / Elevation)** | Células contendo `<script>`, `<svg onload=...>`, `javascript:` | High | Renderização exclusivamente via JSX text nodes; zero `dangerouslySetInnerHTML`, `innerHTML` ou `eval` |
| TM-03 | **CSV Formula Injection / CWE-1236 (Tampering)** | Células começando com `=`, `+`, `-`, `@`, `\t`, `\r` re-exportadas para Excel/Sheets | High | `sanitizeCsvFormulaCell()` aplicado obrigatoriamente em toda célula exportada em CSV |
| TM-04 | **DoS de Memória / UI Freeze (Denial of Service)** | Arquivo gigante (> 50 MB) ou centenas de milhares de linhas na main thread | Medium | Limite padrão de 25 MB (configurável até 50 MB), processamento isolado em Web Worker e descarte explícito de referências ao limpar sessão |
| TM-05 | **ReDoS em Validadores de Formato (Denial of Service)** | Strings extremamente longas contra regex com backtracking | Medium | Expressões regulares lineares e limite máximo de comprimento (256 chars) antes de testar e-mail/telefone/data |
| TM-06 | **Vazamento em Console / Storage (Information Disclosure)** | Logs de debug contendo valores de células ou salvamento em `localStorage` | Medium | Regra ESLint `no-console`, zero logging de valores CSV e zero persistência em browser storage |
| TM-07 | **CSV Malformado (Reliability / Tampering)** | Linhas com número diferente de colunas, aspas não fechadas, BOM UTF-8, cabeçalhos duplicados ou vazios | Low | Normalização segura de cabeçalhos, registro explícito de `parseWarnings` sem alterar o arquivo original |

## Veredito
**APROVADO** para implementação da Sprint 1–4 desde que todas as mitigações acima sejam cobertas por testes unitários e E2E.
