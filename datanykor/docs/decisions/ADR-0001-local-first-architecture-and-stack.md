# ADR-0001: Arquitetura Estática Client-Side Local-First e Stack Tecnológica

- **Status:** Aceito
- **Data:** 2026-12-14
- **Responsável:** AGENT 03 — Architect

## Contexto
O **DataNykor** precisa analisar arquivos CSV com dados potencialmente sensíveis (financeiros, RH, clientes) de forma imediata, confiável e com garantia comprovável de que nenhum dado é enviado a servidores externos.

## Decisão
1. Adotar arquitetura **100% estática client-side** (sem backend, sem autenticação e sem banco de dados na v1).
2. Isolar o processamento pesado em **Web Worker** (`src/workers/csv.worker.ts`) para evitar travamento da UI.
3. Manter `src/core/` e `src/quality/` completamente desacoplados de React e DOM.
4. Adotar a stack enxuta e madura:
   - **UI & Build:** React 19, TypeScript (strict), Vite, Tailwind CSS 4, Lucide, Recharts.
   - **Dados & Validação:** PapaParse e Zod.
   - **Testes & CI:** Vitest, Testing Library, Playwright e GitHub Actions.
5. Impor verificação automatizada anti-rede (`scripts/check-no-network.mjs`) + CSP restritiva (`connect-src 'none'` em produção).

## Alternativas Consideradas
- **Backend Node/Python para análise:** rejeitado por violar o diferencial principal de privacidade zero-upload, aumentar custo operacional e ampliar a superfície de ataque.
- **Redux / Zustand para estado global:** rejeitado na v1 por complexidade desnecessária; React Hooks locais + contrato estruturado de resultado são suficientes.

## Consequências
- **Positivas:** custo de hospedagem mínimo (estático), privacidade comprovável tecnicamente, excelente testabilidade do motor puro.
- **Limitações aceitas:** o tamanho máximo de arquivo depende da memória disponível no navegador do usuário, exigindo limites defensivos e otimização de memória no Worker.
