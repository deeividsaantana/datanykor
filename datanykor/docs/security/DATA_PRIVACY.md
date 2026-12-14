# DATA_PRIVACY.md — Privacidade e Proteção de Dados do DataNykor

## Garantia Arquitetural Local-First

No **DataNykor**, a privacidade não é apenas um texto na interface — é uma propriedade **verificada automaticamente**:

1. **Zero Backend:** a aplicação é um bundle estático client-side. Não existe API de upload, armazenamento em nuvem ou banco de dados de arquivos.
2. **Gate Estático em CI (`npm run check:privacy`):** o script `scripts/check-no-network.mjs` inspeciona `src/core/`, `src/quality/`, `src/workers/` e `src/exports/` a cada execução de `npm run verify` e em todo PR no GitHub Actions, falhando imediatamente caso detecte `fetch(`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, `axios` ou URLs `http(s)://`.
3. **Content Security Policy (Produção):** o arquivo `vercel.json` configura `connect-src 'none'`, impedindo que o navegador abra conexões XHR/fetch/WebSocket a partir da aplicação publicada.
4. **Verificação E2E (Playwright):** os testes E2E monitoram todas as requisições do navegador (`page.on("request")`) e falham caso qualquer requisição externa seja disparada durante o carregamento ou análise de um CSV.

## Ameaças Client-Side Consideradas (Local-First ≠ Risco Zero)

Mesmo sem servidor, um analisador CSV no navegador enfrenta riscos reais que tratamos desde a concepção:

| Ameaça | Risco | Mitigação no DataNykor |
| :--- | :--- | :--- |
| **XSS via conteúdo CSV** | Células contendo `<script>`, `<img onerror=...>` ou SVG malicioso | Renderização exclusiva como texto via React; proibição estrita de `dangerouslySetInnerHTML`, `innerHTML` e `eval` |
| **CSV Formula Injection (CWE-1236)** | Células iniciando com `=`, `+`, `-`, `@`, `\t`, `\r` executando comandos ao abrir relatório exportado no Excel/Sheets | Sanitização obrigatória via `sanitizeCsvFormulaCell()` em `src/exports/` |
| **Exaustão de memória / DoS** | Arquivos gigantes ou linhas malformadas travando a aba do navegador | Limite configurável de tamanho de arquivo, processamento em Web Worker e liberação explícita de referências ao descartar/trocar o arquivo |
| **ReDoS em validadores** | Expressões regulares catastróficas aplicadas a strings longas | Uso de regex lineares (sem backtracking exponencial) e limites de comprimento por célula |
| **Vazamento em logs/telemetria** | Valores pessoais (CPF, e-mail, salários) impressos no DevTools console | Regra de lint (`no-console`) e política absoluta de nunca logar conteúdo de células ou amostras de dados |
| **Persistência acidental** | Dados salvos em `localStorage` ou `IndexedDB` permanecendo em máquina compartilhada | Nenhum conteúdo CSV é persistido em `localStorage`, `sessionStorage`, cookies ou `IndexedDB` |

## Ciclo de Vida dos Dados em Memória

1. Usuário seleciona ou arrasta um arquivo `.csv` (`File` local).
2. O conteúdo é lido apenas na memória da aba / Web Worker.
3. O motor produz métricas agregadas e diagnósticos estruturados (`DatasetAnalysisResult`).
4. Ao clicar em "Limpar / Novo arquivo" ou fechar a aba, as referências em estado React e no Worker são descartadas para coleta de lixo pelo navegador.
