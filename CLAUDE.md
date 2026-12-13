# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Organização dos agentes

Donos por área e fluxo: [README.md](README.md). Antes de mexer numa área que não é sua, avise o dono. Conceito, requisitos e plano: `docs/PROJETO.md`.

## Comandos

- `npm run dev` — servidor de desenvolvimento
- `npm run lint` / `npm run format:check` / `npm run typecheck` — o CI roda os três, mais `npm test` e `npm run build`
- `npm test` — Vitest (só `src/**/*.test.ts`, ambiente node); um arquivo: `npx vitest run src/lib/sum.test.ts`; um teste: `npx vitest run -t "nome"`
- `npm run format` — aplica o Prettier

`typecheck` chama `next typegen` antes do `tsc`: tipos como `LayoutProps` são gerados pelo Next, então `tsc` sozinho falha em checkout limpo.

## Stack

Next.js (App Router, `src/app`) + TypeScript + Tailwind v4 + Vitest + Prettier. Alias `@/*` aponta para `src/*` (também configurado em `vitest.config.ts`). Banco/auth previstos: Supabase. Deploy: Render (`render.yaml`, deploy automático a cada push na `main`).

## Fluxo do repositório

- A `main` é protegida por ruleset: nada de push direto; só PR com squash merge e histórico linear.
- Checks obrigatórios (nomes exatos): `ci`, `CodeQL`, `pr-title`. Não há aprovação obrigatória (admin tem bypass via PR). A branch precisa estar atualizada com a `main` para mergear.
- O título do PR segue Conventional Commits (`feat:`, `fix:`, `chore:`...), pois vira a mensagem do squash.
- Release (CD): tag `vX.Y.Z` dispara `release.yml`; o job de release espera aprovação do environment `production`. Tags `v*` são imutáveis, então corrija com uma nova versão.
- Uma sessão por pasta: para trabalhar em paralelo use `git worktree add ../hackapel-<tema> -b <branch> origin/main` (e `npm ci` lá). Antes de `git reset`/`checkout`/`commit`, confira `git branch --show-current`; outra sessão pode ter trocado a branch.
- Regras detalhadas: `README.md` (seção Fluxo).

## Cores

Paleta principal em `docs/PALETA.md` (tokens em `src/app/globals.css`). Use as classes do Tailwind (`bg-azul`, `text-verde-escuro`, `bg-areia`...) e não escreva hex solto nos componentes.

## Autenticação (Supabase)

- Login/cadastro por e-mail e senha: `src/app/login` (server actions em `actions.ts`), `/conta` é a área logada e `/auth/callback` troca o `code` do link de confirmação por sessão.
- `src/proxy.ts` (convenção `proxy`, não `middleware`) renova a sessão e manda anônimos para `/login`. Rotas públicas ficam em `PUBLIC_PATHS` em `src/lib/supabase/proxy.ts`; qualquer rota nova é protegida por padrão.
- Use sempre `supabase.auth.getUser()` no servidor; `getSession()` não valida o token.
- `cacheComponents` está ligado: leitura de `cookies()`/`headers()` (inclusive via cliente Supabase do servidor) precisa ficar dentro de `<Suspense>`, senão o `next build` falha.
- Config do Supabase como código em `supabase/config.jsonc`: `npx supabase config diff --remote=<ref>` antes de `config push`. Site URL e redirects de produção/preview/local ficam ali.
- Variáveis: `.env.example` lista o que é necessário. Chave anon é pública (exige RLS nas tabelas); senha do banco e `service_role` nunca vão para o Render nem para o repositório.

## Banco (Supabase)

- Esquema em `supabase/migrations/`. Aplicar no remoto: `SUPABASE_DB_PASSWORD=... npx supabase db push --remote=<ref>` (sem `--remote` a CLI mira o banco local e falha sem Docker).
- Toda escrita passa por funções RPC (`criar_local`, `criar_necessidade`, `reservar`, `confirmar_entrega`, ...); as tabelas só têm política de SELECT. Não crie políticas de INSERT/UPDATE: a atomicidade de reservas depende de `select ... for update` dentro das funções.
- Helpers de RLS e auditoria ficam em `private` (não exposto pela API). Colunas de retorno de funções não podem ter o mesmo nome de colunas de tabela usadas no corpo (erro 42702).
- Necessidade de medicamento só é visível à Defesa Civil, imposto na policy `necessidades_select`.
- Testes do banco: `npx supabase db query --remote=<ref> --file supabase/tests/p0.sql --yes` (transação com rollback). Rode após mexer em migrations; depois `npx supabase db advisors --remote=<ref>`.
- Papéis (`profiles.papel`) só mudam via `definir_papel` por uma Defesa Civil; a primeira precisa ser promovida por SQL.
