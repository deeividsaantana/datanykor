# DataNykor

Analisador de qualidade de dados CSV que roda 100% no navegador. Você arrasta um arquivo e recebe diagnóstico de colunas vazias, duplicidades, tipos inconsistentes e estatísticas descritivas, com uma pontuação de qualidade decomposta por dimensão. Nenhum byte do arquivo sai da sua máquina.

**Demo:** https://python-puce-mu.vercel.app

## Destaques

- Processamento em Web Worker, sem travar a interface.
- Pontuação transparente de 0 a 100: Completude (35%), Validade (30%), Unicidade (20%) e Consistência (15%).
- Exportação em JSON, Markdown e CSV, com proteção contra CSV Formula Injection.
- Privacidade verificada: CSP `connect-src 'none'`, checagem de rede no CI e testes E2E.
- TypeScript estrito, lint, testes unitários (Vitest) e E2E (Playwright).

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, Recharts, PapaParse e Zod.

## Rodando localmente

```bash
cd datanykor
npm ci
npm run dev      # servidor de desenvolvimento
npm run verify   # typecheck, lint, privacidade, testes e build
```

## Estrutura

| Pasta | Conteúdo |
| :--- | :--- |
| `datanykor/` | O app (código, testes, docs e configuração de deploy) |
| `datanykor/docs/` | Arquitetura, decisões (ADRs), segurança e planejamento |
| `archive/` | Protótipo anterior de landing page, mantido só como histórico |

Detalhes completos do app estão em [`datanykor/README.md`](datanykor/README.md).

## Deploy

App estático. Na Vercel, importar o repositório com **Root Directory** `datanykor`.
