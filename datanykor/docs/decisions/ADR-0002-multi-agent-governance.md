# ADR-0002: Governança Multiagente com 10 Skills Independentes

- **Status:** Aceito
- **Data:** 2026-12-14
- **Responsável:** AGENT 01 — Orchestrator & AGENT 03 — Architect

## Contexto
Desenvolver o DataNykor por comandos ad-hoc sem separação de responsabilidades aumenta o risco de acoplamento entre UI e motor de dados, regressões silenciosas, documentação defasada e brechas de privacidade.

## Decisão
1. Estruturar o fluxo de engenharia em **10 agentes especializados**, cada um regido por uma Skill independente e versionada em `.agents/skills/<skill>/SKILL.md` contendo 10 seções obrigatórias.
2. Manter `PROJECT_STATE.md` como fonte única de verdade sobre fase atual, entregas, bloqueios e próximas prioridades.
3. Garantir autoridade independente de veto para **AGENT 07 (Security & Privacy)** e **AGENT 08 (QA Engineer)**.
4. Proibir autoaprovação de PRs e push/merge direto na `main`; o responsável humano detém a aprovação final.
5. Manter as Skills agnósticas de fornecedor/plataforma de IA (Markdown autocontido).

## Alternativas Consideradas
- **Agente único generalista sem limites de arquivo:** rejeitado por dificultar revisão, rastreabilidade e segregação entre implementação e auditoria de segurança/QA.

## Consequências
- **Positivas:** alta qualidade de engenharia, previsibilidade, excelente valor demonstrativo de processo e facilidade de evolução.
- **Trade-offs:** exige disciplina para atualizar `PROJECT_STATE.md`, ADRs e checklists de PR a cada entrega.
