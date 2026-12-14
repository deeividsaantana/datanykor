# DataNykor

**Data quality, privacy and engineering.**

O **DataNykor** é um analisador automático de qualidade de dados CSV **100% local-first**: arraste um arquivo CSV e receba diagnósticos de colunas vazias, duplicidades, valores inconsistentes, dados ausentes, estatísticas descritivas e pontuação transparente de qualidade — **sem nunca enviar o arquivo para um servidor**.

## Funcionalidades (v1.0)

- **Upload Drag-and-Drop 100% Local:** seleção de arquivo com validação de tamanho, opções de delimitador (`auto`, `,`, `;`, `\t`, `|`), encoding (`UTF-8`, `ISO-8859-1`, `Windows-1252`), separador decimal (`.` ou `,`) e botão para testar com CSV sintético.
- **Processamento em Web Worker:** análise executada fora da main thread com cancelamento e liberação de memória ao limpar a sessão.
- **Motor Analítico Desacoplado:**
  - Detecção de colunas 100% vazias, diferenciação entre célula vazia (`""`) e literais nulos (`NULL`, `N/A`, `NaN`).
  - Detecção de linhas duplicadas exatas e duplicidades por coluna.
  - Inferência de tipos (`integer`, `number`, `boolean`, `date`, `email`, `phone`, `string`, `mixed`) e valores incompatíveis.
  - Estatísticas descritivas (`min`, `max`, `mean`, `median`, `stdDev`) e Top 5 valores mais frequentes por coluna.
  - Regras de consistência (capitalização inconsistente, espaços sobrando e avisos estruturais de parsing).
- **Pontuação Transparente (0–100):** decomposição explícita em Completude (35%), Validade (30%), Unicidade (20%) e Consistência (15%).
- **Exportação Local Segura:** download em JSON, Markdown e CSV sanitizado contra CSV Formula Injection (CWE-1236).

## Diferenciais de Engenharia

- **Privacidade Verificada em CI e E2E:** `npm run check:privacy` bloqueia chamadas de rede em `src/core/`, `src/quality/`, `src/workers/` e `src/exports/`; `vercel.json` aplica CSP `connect-src 'none'`; testes E2E Playwright validam zero requisições externas.
- **Governança Multiagente:** 10 Skills independentes versionadas em `.agents/skills/*/SKILL.md` com segregação de responsabilidades e veto independente de QA e Security.

## Stack Tecnológica

| Camada | Tecnologia |
| :--- | :--- |
| UI | React 19 + Tailwind CSS 4 + Lucide + Recharts |
| Linguagem & Build | TypeScript (strict) + Vite |
| Parsing & Validação | PapaParse + Zod |
| Testes | Vitest + Testing Library + Playwright |
| CI/CD | GitHub Actions |

## Começando localmente

```bash
# Instalar dependências
npm install

# Rodar servidor de desenvolvimento
npm run dev

# Executar a suíte obrigatória de verificação local
npm run verify

# Executar testes E2E (requer Chromium do Playwright)
npx playwright install chromium
npm run test:e2e
```

## Documentação do Projeto

- [Estado Atual do Projeto](PROJECT_STATE.md)
- [Roadmap](ROADMAP.md)
- [Backlog Técnico](docs/planning/BACKLOG.md)
- [Arquitetura](docs/architecture/ARCHITECTURE.md)
- [Decisões Arquiteturais (ADRs)](docs/decisions/DECISIONS.md)
- [Privacidade e Segurança dos Dados](docs/security/DATA_PRIVACY.md)
- [Threat Model de CSV](docs/security/THREAT_MODEL_CSV.md)
- [Política de Segurança](SECURITY.md)
- [Estratégia de Testes](docs/guides/TESTING.md)
- [Guia de Contribuição](CONTRIBUTING.md)
- [Governança de Agentes](AGENTS.md)
- [Changelog](CHANGELOG.md)
