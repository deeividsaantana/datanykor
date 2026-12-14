# CONTRIBUTING.md — Guia de Contribuição do DataNykor

## Fluxo de Branches (GitHub Flow)

A branch `main` deve permanecer sempre estável e publicável. Todo trabalho ocorre em branches curtas criadas a partir da `main`:

| Prefixo | Utilização | Exemplo |
| :--- | :--- | :--- |
| `feat/*` | Novas funcionalidades | `feat/csv-upload`, `feat/duplicate-detection` |
| `fix/*` | Correções de bugs | `fix/csv-encoding`, `fix/empty-column-detection` |
| `refactor/*` | Refatorações sem mudança funcional | `refactor/isolate-profiler` |
| `test/*` | Melhorias e cobertura de testes | `test/quality-engine` |
| `docs/*` | Documentação e ADRs | `docs/architecture` |
| `chore/*` | CI/CD, tooling e manutenção | `chore/ci-pipeline` |

## Padrão de Commits (Conventional Commits)

Use mensagens concisas em inglês no padrão `<type>: <short description>`:

- `feat: add csv file upload`
- `feat: implement column profiling`
- `fix: handle malformed csv records`
- `test: add duplicate detection cases`
- `refactor: isolate data analysis engine`
- `docs: document privacy architecture`
- `chore: configure continuous integration`

## Ciclo Obrigatório de Pull Request

1. Atualizar `main` e criar branch curta:
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feat/sua-tarefa
   ```
2. Implementar em escopo delimitado (vinculado a uma Issue/item do backlog).
3. Executar validações locais obrigatórias:
   ```bash
   npm run verify
   ```
4. Fazer commit seguindo Conventional Commits e enviar a branch (`git push -u origin feat/sua-tarefa`).
5. Abrir Pull Request usando o template `.github/PULL_REQUEST_TEMPLATE.md` e vincular a Issue (`Closes #N`).
6. Aguardar execução verde do GitHub Actions (`DataNykor CI`).
7. Passar por revisão independente (código, QA e Security quando aplicável).
8. Resolver todos os comentários e solicitar nova revisão se necessário.
9. Aprovação humana e merge na `main`.

## Proteções Recomendadas na Branch `main` (GitHub Settings)

Ao conectar o repositório ao GitHub, configure Branch Protection Rules para `main`:
- Bloquear push direto (inclusive para administradores/agentes).
- Exigir Pull Request antes do merge.
- Exigir aprovação independente (autor nunca aprova o próprio PR).
- Exigir status checks obrigatórios verdes (`Verify (...)` e `E2E (Playwright)`).
- Exigir resolução de todas as conversas do PR.
- Bloquear force push e exclusão da branch `main`.

## Definition of Done (DoD)

Uma tarefa só é considerada concluída quando:
- Atende todos os critérios de aceitação da Issue.
- Possui tipagem TypeScript estrita (sem erros em `npm run typecheck`).
- Possui testes relevantes passando.
- Passa no `npm run check:privacy` e não introduz vulnerabilidades conhecidas.
- Respeita a separação arquitetural (`src/core` e `src/quality` independentes de React).
- Atualiza documentação e `PROJECT_STATE.md` quando necessário.
- Passa por revisão independente e CI verde.
