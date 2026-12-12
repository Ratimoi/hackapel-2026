# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Comandos

- `npm run dev` — servidor de desenvolvimento
- `npm run lint` / `npm run format:check` / `npm run typecheck` — o CI roda os três, mais `npm test` e `npm run build`
- `npm test` — Vitest (só `src/**/*.test.ts`, ambiente node); um arquivo: `npx vitest run src/lib/sum.test.ts`; um teste: `npx vitest run -t "nome"`
- `npm run format` — aplica o Prettier

`typecheck` chama `next typegen` antes do `tsc`: tipos como `LayoutProps` são gerados pelo Next, então `tsc` sozinho falha em checkout limpo.

## Stack

Next.js (App Router, `src/app`) + TypeScript + Tailwind v4 + Vitest + Prettier. Alias `@/*` aponta para `src/*` (também configurado em `vitest.config.ts`). Banco/auth previstos: Supabase. Deploy: Vercel.

## Fluxo do repositório

- A `main` é protegida por ruleset: nada de push direto; só PR com squash merge e histórico linear.
- Checks obrigatórios (nomes exatos): `ci`, `CodeQL`, `pr-title`, `Vercel`. Cada PR precisa de 1 aprovação (admin tem bypass via PR). A branch precisa estar atualizada com a `main` para mergear.
- O título do PR segue Conventional Commits (`feat:`, `fix:`, `chore:`...), pois vira a mensagem do squash.
- Release (CD): tag `vX.Y.Z` dispara `release.yml`; o job de release espera aprovação do environment `production`. Tags `v*` são imutáveis, então corrija com uma nova versão.
- Regras detalhadas: `docs/GOVERNANCA.md`.
