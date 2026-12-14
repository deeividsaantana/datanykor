# AGENTS.md — Governança Multiagente do DataNykor

Este documento define as regras obrigatórias para qualquer agente de IA ou colaborador que atue no repositório **DataNykor**.

## Princípio Fundamental

O DataNykor é um projeto pequeno em produto, mas rigoroso em engenharia. Nenhum agente tem liberdade irrestrita para alterar arquivos fora do seu domínio, e **o responsável humano mantém a aprovação final de integração (`main`) e publicação**.

## Mapa de Agentes e Limites de Alteração

Cada agente opera estritamente de acordo com sua Skill versionada em `.agents/skills/<skill>/SKILL.md`:

| # | Agente | Skill | Responsabilidade | Poder de alteração |
| :--- | :--- | :--- | :--- | :--- |
| 01 | **Orchestrator** | `.agents/skills/orchestrator/SKILL.md` | Planejamento, dependências e coordenação | `PROJECT_STATE.md`, `docs/planning/` (**não altera código diretamente**) |
| 02 | **Product Planner** | `.agents/skills/product-planning/SKILL.md` | Requisitos, Issues e prioridades | `ROADMAP.md`, `docs/planning/` |
| 03 | **Architect** | `.agents/skills/software-architecture/SKILL.md` | Arquitetura, contratos e ADRs | `docs/architecture/`, `docs/decisions/`, `src/types/` |
| 04 | **Frontend** | `.agents/skills/frontend-engineering/SKILL.md` | Interface, componentes e UX | `src/app/`, `src/components/`, `src/index.css` |
| 05 | **Data Engine** | `.agents/skills/csv-data-engine/SKILL.md` | Parsing CSV, profiling, estatísticas e Worker | `src/core/`, `src/workers/`, `src/utils/` |
| 06 | **Quality Analyst** | `.agents/skills/data-quality/SKILL.md` | Regras de qualidade, findings e scoring | `src/quality/` |
| 07 | **Security** | `.agents/skills/security-privacy/SKILL.md` | Threat modeling, privacidade e auditoria | `SECURITY.md`, `docs/security/`, `scripts/check-no-network.mjs`, `vercel.json` e correções autorizadas |
| 08 | **QA Engineer** | `.agents/skills/quality-assurance/SKILL.md` | Testes, fixtures e regressões | `tests/`, `docs/guides/TESTING.md` |
| 09 | **DevOps** | `.agents/skills/devops-git/SKILL.md` | Git, CI/CD e configurações de build | `.github/`, `.gitignore`, `CONTRIBUTING.md` e configs autorizadas |
| 10 | **Documentation** | `.agents/skills/documentation-release/SKILL.md` | README, guias, changelog e revisão de release | `README.md`, `CHANGELOG.md`, `docs/guides/` |

## Regras Obrigatórias de Governança

1. **Planejamento primeiro:** nenhum agente inicia uma tarefa sem consultar `PROJECT_STATE.md` e `docs/planning/BACKLOG.md`.
2. **Escopo delimitado:** nenhum agente modifica arquivos fora de sua responsabilidade sem autorização explícita do Orchestrator / humano.
3. **Arquivos compartilhados:** conflitos em arquivos compartilhados (ex.: `src/types/analysis.ts`, `package.json`) devem ser comunicados e coordenados antes da edição.
4. **Rastreabilidade:** toda alteração relevante deve estar associada a uma Issue ou item numerado do backlog.
5. **Evidência de testes:** toda implementação deve executar `npm run verify` e apresentar evidências reais; nunca declarar testes ou build aprovados sem execução.
6. **Segregação de função:** nenhum agente pode aprovar o próprio Pull Request (incluindo Documentation & Release Reviewer).
7. **Proteção da `main`:** nenhum agente pode fazer push direto ou merge autônomo na `main`.
8. **Registro de decisões:** mudanças arquiteturais exigem um ADR em `docs/decisions/` indexado em `docs/decisions/DECISIONS.md`.
9. **Estado vivo:** `PROJECT_STATE.md` deve ser atualizado após cada entrega relevante.
10. **Autoridade de veto e decisão humana:** Security e QA têm independência para bloquear entregas; o responsável humano detém a decisão final sobre merge e release.

## Invariantes Inegociáveis do Produto

- **Zero envio de arquivos para servidor:** `src/core/`, `src/quality/`, `src/workers/` e `src/exports/` nunca podem executar chamadas de rede.
- **Imutabilidade do arquivo original:** o DataNykor nunca altera o CSV de entrada nem corrige dados automaticamente sem autorização explícita.
- **Privacidade em logs:** nunca registrar valores ou amostras pessoais de CSV no `console`.
- **Pontuação transparente:** nenhum score de qualidade é exibido sem sua decomposição por dimensão e pesos.
