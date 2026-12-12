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
