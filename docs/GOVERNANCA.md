# Governança do repositório

| Regra                                              | O que faz                                                                                       | Onde está configurada                              |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| PR obrigatório (sem aprovação exigida)             | Sem push direto; todo PR passa pelos checks, mas não exige aprovação (admin tem bypass via PR)  | Ruleset `protect-main`                             |
| Status checks `ci`, `CodeQL`, `pr-title`, `Vercel` | Merge só com lint/testes/build, análise de segurança, título válido e preview da Vercel prontos | Ruleset + `.github/workflows/` + integração Vercel |
| Branch atualizada                                  | O PR precisa estar em dia com a `main` antes do merge                                           | Ruleset (strict)                                   |
| Conversas resolvidas                               | Comentários de review precisam ser fechados                                                     | Ruleset                                            |
| Histórico linear + squash                          | Um commit por PR, histórico limpo                                                               | Ruleset + settings do repo                         |
| Sem force push / deleção                           | Protege o histórico                                                                             | Ruleset                                            |
| CODEOWNERS                                         | Dono do código é pedido como revisor                                                            | `.github/CODEOWNERS`                               |
| Título Conventional Commits                        | Padroniza o histórico e as notas de release                                                     | `pr-title.yml`                                     |
| Permissões mínimas nos workflows                   | `GITHUB_TOKEN` só lê por padrão                                                                 | `permissions:` em cada workflow                    |
| `concurrency` no CI                                | Cancela execuções obsoletas                                                                     | `ci.yml`                                           |
| CodeQL                                             | Detecta vulnerabilidades no código (SAST)                                                       | `codeql.yml`                                       |
| Dependabot                                         | PRs semanais de dependências e actions                                                          | `dependabot.yml`                                   |
| Secret scanning + push protection                  | Bloqueia push com segredos                                                                      | Settings de segurança                              |
| Release por tag `v*`                               | CD: build, aprovação manual, GitHub Release                                                     | `release.yml` + environment `production`           |
| Tags `v*` protegidas                               | Tags de release não podem ser alteradas/apagadas                                                | Ruleset `protect-tags`                             |
| SECURITY.md                                        | Canal privado para reportar vulnerabilidades                                                    | `SECURITY.md`                                      |

## Donos por área

Time: Felipe, Ramiro, Arthur, Miguel e Victor. O dono conduz a área e é pedido como revisor (`.github/CODEOWNERS`); qualquer pessoa pode contestar ou corrigir, mas avisa o dono antes de mudança estrutural.

| Área                                   | Dono   | Pastas                                                                              |
| -------------------------------------- | ------ | ----------------------------------------------------------------------------------- |
| Banco, auth, deploy, CI e governança   | Ramiro | `supabase/`, `src/lib/supabase/`, `src/app/login`, `.github/`, `docs/GOVERNANCA.md` |
| Assistente de IA                       | Miguel | `src/lib/assistente/`, `src/app/api/assistente/`, `docs/ASSISTENTE.md`              |
| Plano, requisitos e produto            | Felipe | `docs/PLANO_IMPLEMENTACAO.md`, `docs/REQUIREMENTS.md`, `docs/PROPOSTA.md`           |
| Telas e mapa (front)                   | Arthur | `src/app/` (menos login e api), `src/components/`                                   |
| Testes, dados simulados e demonstração | Victor | `**/*.test.ts`, `supabase/tests/`, `supabase/seed.sql`, `docs/telas/`               |

## Trabalho em equipe

1. Uma tarefa por branch curta, a partir da `main` atualizada; PR pequeno, merge rápido.
2. Antes de abrir PR, rode os comandos do README; o CI repete a mesma coisa.
3. A branch some sozinha no merge. Branch parada há mais de uma semana sem PR deve ser apagada.
4. Mudou uma regra do fluxo? Edite só este arquivo; README e CLAUDE.md apenas apontam para cá.
5. Escreveu documento novo? Só se alguém vai usar; documento sem dono vira lixo.
