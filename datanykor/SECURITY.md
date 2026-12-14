# SECURITY.md — Política de Segurança do DataNykor

## Compromisso Local-First

O **DataNykor** foi projetado para processar arquivos CSV **exclusivamente no navegador do usuário**. Nenhum conteúdo de arquivo, nome de coluna, estatística ou valor pessoal é enviado a servidores externos.

## Controles de Segurança Aplicados

| Área | Controle implementado / exigido |
| :--- | :--- |
| Processamento CSV | 100% client-side (navegador / Web Worker) |
| Rede | `scripts/check-no-network.mjs` bloqueia `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `EventSource`, `axios` e URLs HTTP(S) nos módulos de dados |
| CSP (Produção) | `vercel.json` define `connect-src 'none'`, `object-src 'none'`, `frame-ancestors 'none'`, `default-src 'self'` |
| XSS | Proibido `dangerouslySetInnerHTML`, `innerHTML`, `eval` ou `new Function` com conteúdo CSV |
| CSV Formula Injection | Sanitização obrigatória (`sanitizeCsvFormulaCell`) em qualquer exportação tabular (CWE-1236) |
| Arquivos maliciosos | Validação de opções (Zod), limites defensivos de tamanho e tratamento seguro de linhas malformadas |
| Logs | Proibido registrar conteúdo ou valores de células CSV em `console.log` |
| Dependências | `npm audit --omit=dev --audit-level=high` executado em CI |

## Reporte Responsável de Vulnerabilidades

**Não abra uma Issue pública para vulnerabilidades de segurança.**

Caso encontre uma vulnerabilidade (vazamento de rede, XSS, injeção de fórmula, DoS ou falha de dependência):
1. Envie os detalhes de forma privada ao mantenedor do repositório (via GitHub Security Advisories / contato privado).
2. Inclua passos reproduzíveis usando **apenas dados sintéticos** (nunca arquivos reais ou dados pessoais).
3. Aguarde confirmação e correção coordenada antes da divulgação pública.
