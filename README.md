# hackapel-2026

Hub de ajuda "Pelotas Resiliente": mostra a quem quer ajudar para onde ir e o que levar. Next.js, TypeScript, Tailwind e Supabase, com deploy na Vercel.

## Rodando

```bash
npm install
cp .env.example .env.local   # preencha as chaves
npm run dev                  # http://localhost:3000
```

Antes de abrir PR: `npm run format:check && npm run lint && npm run typecheck && npm test && npm run build` (o CI repete isso).

## Fluxo

1. Branch curta a partir da `main` (`feat/...`, `fix/...`); a branch some no merge.
2. PR com título em Conventional Commits (`feat: ...`). O merge é sempre squash, sem push direto.
3. Checks obrigatórios: `ci`, `CodeQL`, `pr-title`, `Vercel`, com a branch em dia com a `main`. Não exige aprovação.
4. Merge na `main` publica em produção. Release opcional: tag `vX.Y.Z` (precisa de aprovação do ambiente `production`).
5. Regras vivem no ruleset do GitHub e em `.github/`; se mudar uma, mude só este arquivo.

## Donos por área

Quem conduz a área é pedido como revisor (`.github/CODEOWNERS`). Avise o dono antes de mudar a estrutura da área dele.

| Área                               | Dono   |
| ---------------------------------- | ------ |
| Banco, login, deploy e CI          | Ramiro |
| Assistente de IA                   | Miguel |
| Plano, requisitos e produto (docs) | Felipe |
| Telas e mapa                       | Arthur |
| Testes, dados simulados e mockups  | Victor |

## Documentos

- [docs/PROPOSTA.md](docs/PROPOSTA.md): conceito. [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md): requisitos e decisões. [docs/PLANO_IMPLEMENTACAO.md](docs/PLANO_IMPLEMENTACAO.md): plano.
- [docs/telas](docs/telas): mockups HTML (referência visual, não são o app).
- [src/lib/assistente/README.md](src/lib/assistente/README.md): assistente de IA. [CLAUDE.md](CLAUDE.md): guia para o Claude Code.
