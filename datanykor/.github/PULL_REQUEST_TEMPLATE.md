## Resumo
Descreva de forma objetiva o que este PR altera e por quê.

## Issue vinculada
Closes #

## Agente / Domínio responsável
- [ ] Architect (`src/types/`, `docs/architecture/`, `docs/decisions/`)
- [ ] Frontend (`src/app/`, `src/components/`)
- [ ] Data Engine (`src/core/`, `src/workers/`)
- [ ] Quality Analyst (`src/quality/`)
- [ ] Security & Privacy (`SECURITY.md`, `docs/security/`, `scripts/check-no-network.mjs`, `src/exports/`)
- [ ] QA Engineer (`tests/`)
- [ ] DevOps (`/.github/`, tooling)
- [ ] Documentation (`README.md`, `CHANGELOG.md`, `docs/guides/`)

## Evidências de verificação
Cole abaixo os comandos executados e os resultados observados:
- [ ] `npm run verify` (typecheck, lint, check:privacy, test, build)
- [ ] `npm run test:e2e` (quando aplicável)

## Checklist de Engenharia e Segurança (Definition of Done)
- [ ] Atende todos os critérios de aceitação da Issue vinculada.
- [ ] Nenhuma chamada de rede foi adicionada ao motor de dados (`src/core`, `src/quality`, `src/workers`, `src/exports`).
- [ ] Nenhum dado ou valor de arquivo CSV é registrado em `console.log`.
- [ ] Sem uso de HTML dinâmico não sanitizado (`dangerouslySetInnerHTML`, `innerHTML`, `eval`).
- [ ] Exportações sanitizam fórmulas contra CSV Formula Injection (se aplicável).
- [ ] Testes relevantes foram adicionados ou atualizados.
- [ ] Documentação / `PROJECT_STATE.md` / ADR atualizados quando necessário.
- [ ] Revisão independente (QA / Security) solicitada; autor não aprova o próprio PR.
