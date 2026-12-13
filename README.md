# hackapel-2026

Hub de ajuda "Pelotas Resiliente": mostra a quem quer ajudar para onde ir e o que levar. Next.js, TypeScript, Tailwind e Supabase, com deploy no Render (https://hackapel-2026.onrender.com).

## Rodando

```bash
npm install
cp .env.example .env.local   # as chaves públicas já vêm preenchidas
npm run dev                  # http://localhost:3000
```

Segredos (nunca no repositório, que é público): `GEMINI_API_KEY` é gerada por cada pessoa, grátis, em aistudio.google.com/apikey; `SUPABASE_DB_PASSWORD` só é necessária para aplicar migrations e fica com o Ramiro. Para o assistente funcionar só é preciso a chave do Gemini.

Antes de abrir PR: `npm run format:check && npm run lint && npm run typecheck && npm test && npm run build` (o CI repete isso).

## Fluxo

1. Branch curta a partir da `main` (`feat/...`, `fix/...`); a branch some no merge.
2. PR com título em Conventional Commits (`feat: ...`). O merge é sempre squash, sem push direto.
3. Checks obrigatórios: `ci`, `CodeQL`, `pr-title`, `Vercel`, com a branch em dia com a `main`. Não exige aprovação.
4. Merge na `main` publica em produção. Release opcional: tag `vX.Y.Z` (precisa de aprovação do ambiente `production`).
5. **Uma sessão (pessoa ou Claude Code) por pasta.** Trabalho em paralelo usa um worktree próprio: `git worktree add ../hackapel-<tema> -b <branch> origin/main` e `npm ci` lá (link para `node_modules` quebra o build). Antes de `git reset`, `checkout` ou `commit`, confira `git branch --show-current`.
6. Regras vivem no ruleset do GitHub e em `.github/`; se mudar uma, mude só este arquivo.

## Donos por área

Quem conduz a área é pedido como revisor (`.github/CODEOWNERS`). Avise o dono antes de mudar a estrutura da área dele.

| Área                               | Dono   |
| ---------------------------------- | ------ |
| Banco, login, deploy e CI          | Ramiro |
| Assistente de IA                   | Miguel |
| Plano, requisitos e produto (docs) | Arthur |
| Telas e mapa                       | Felipe |
| Testes e dados simulados           | Victor |

## Documentos

- [docs/PROJETO.md](docs/PROJETO.md): conceito, requisitos, decisões e plano.
- [src/lib/assistente/README.md](src/lib/assistente/README.md): assistente de IA. [CLAUDE.md](CLAUDE.md): guia para o Claude Code.
