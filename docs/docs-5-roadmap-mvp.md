# Fase 5: Roadmap de Entrega do MVP (Milestones & Issues)

Este documento consolida o planejamento operacional do **TodoX** até o lançamento do MVP para os primeiros **50–100 usuários beta** (`docs/docs-1-concepcao-estrategica.md`), organizando o backlog em **3 Milestones** orientadas a entrega contínua no GitHub.

---

## Visão Geral das Milestones

| Milestone | Foco | Issues | Link |
| :--- | :--- | :---: | :--- |
| **Milestone 1 — MVP Core & Usabilidade Mobile** | Desbloqueio do uso diário em desktop e mobile | 4 | [Milestone 1](https://github.com/brunom-dev/project-todox/milestone/1) |
| **Milestone 2 — Dados, Calendário & Regras de Negócio** | Evolução do banco, calendário, dashboard acionável e lembretes (`RN03`) | 5 | [Milestone 2](https://github.com/brunom-dev/project-todox/milestone/2) |
| **Milestone 3 — Produção** | Landing page, reset de senha, LGPD, Docker prod, CI/CD e E2E | 3 | [Milestone 3](https://github.com/brunom-dev/project-todox/milestone/3) |

---

## Milestone 1 — MVP Core & Usabilidade Mobile

*Objetivo: permitir que um usuário utilize o TodoX de ponta a ponta em desktop e smartphone sem bloqueios de navegação ou configuração.*

| Issue | Título | Requisitos / Regras | Agentes `.spec/` Recomendados |
| :--- | :--- | :--- | :--- |
| [#8](https://github.com/brunom-dev/project-todox/issues/8) | [Frontend] Gestão de Categorias e Paleta de Cores | `RF03` | `agent_product-analyst`, `agent_uiux-specialist`, `agent_frontend-specialist`, `agent_code-reviewer` |
| [#9](https://github.com/brunom-dev/project-todox/issues/9) | [Frontend] Perfil e Configurações de Conta | `RF01` | `agent_uiux-specialist`, `agent_frontend-specialist`, `agent_code-reviewer` |
| [#10](https://github.com/brunom-dev/project-todox/issues/10) | [RNF01] Implementar navegação mobile responsiva e ações touch em cards | `RNF01` | `agent_uiux-specialist`, `agent_frontend-specialist`, `agent_qa-specialist` |
| [#11](https://github.com/brunom-dev/project-todox/issues/11) | [RF02/RF04] Polimento de UX em Tarefas e Metas (timezone, modal de confirmação e toasts) | `RF02`, `RF04` | `agent_frontend-specialist`, `agent_uiux-specialist`, `agent_qa-specialist` |

---

## Milestone 2 — Dados, Calendário & Regras de Negócio

*Objetivo: alinhar banco de dados, documentação e regras de negócio (`RN02`, `RN03`) além de concluir a experiência diária de calendário e Dashboard.*

| Issue | Título | Requisitos / Regras | Agentes `.spec/` Recomendados |
| :--- | :--- | :--- | :--- |
| [#12](https://github.com/brunom-dev/project-todox/issues/12) | [RF05/RNF02] Adicionar completedAt, updatedAt e índices no PostgreSQL | `RF05`, `RNF02` | `agent_database-specialist`, `agent_backend-specialist`, `agent_qa-specialist` |
| [#13](https://github.com/brunom-dev/project-todox/issues/13) | [RF04/docs] Formalizar Metas de Compra no schema do banco e na documentação | `RF04`, `docs/` | `agent_product-analyst`, `agent_software-architect`, `agent_database-specialist`, `agent_backend-specialist`, `agent_frontend-specialist` |
| [#14](https://github.com/brunom-dev/project-todox/issues/14) | [RF02] Adicionar visualização em Calendário na Gestão de Tarefas | `RF02`, `RNF01` | `agent_uiux-specialist`, `agent_frontend-specialist`, `agent_qa-specialist` |
| [#15](https://github.com/brunom-dev/project-todox/issues/15) | [RF05] Adicionar Tarefas de Hoje e Onboarding de primeiro acesso no Dashboard | `RF05` | `agent_uiux-specialist`, `agent_frontend-specialist`, `agent_qa-specialist` |
| [#16](https://github.com/brunom-dev/project-todox/issues/16) | [RF06/RN03] Implementar sistema de Lembretes com validação temporal | `RF06`, `RN03`, `RN01` | `agent_product-analyst`, `agent_software-architect`, `agent_database-specialist`, `agent_backend-specialist`, `agent_frontend-specialist`, `agent_qa-specialist` |

---

## Milestone 3 — Produção

*Objetivo: preparar o produto para publicação pública com segurança, conformidade LGPD, automação de entrega e testes ponta a ponta.*

| Issue | Título | Requisitos / Regras | Agentes `.spec/` Recomendados |
| :--- | :--- | :--- | :--- |
| [#17](https://github.com/brunom-dev/project-todox/issues/17) | [RF01] Criar Landing Page pública e fluxo seguro de Recuperação de Senha | `RF01`, `RNF03` | `agent_product-analyst`, `agent_uiux-specialist`, `agent_security-specialist`, `agent_database-specialist`, `agent_backend-specialist`, `agent_frontend-specialist` |
| [#18](https://github.com/brunom-dev/project-todox/issues/18) | [RNF04] Implementar conformidade LGPD (exclusão de conta, exportação e aviso de privacidade) | `RNF04`, `RNF03`, `RN01` | `agent_product-analyst`, `agent_security-specialist`, `agent_database-specialist`, `agent_backend-specialist`, `agent_frontend-specialist` |
| [#19](https://github.com/brunom-dev/project-todox/issues/19) | [RNF02/RNF03] Configurar Docker de produção, CI/CD e testes E2E (Playwright) | `RNF02`, `RNF03` | `agent_devops-specialist`, `agent_qa-specialist`, `agent_code-reviewer` |
