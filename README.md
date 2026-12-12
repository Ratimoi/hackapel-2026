# hackapel-2026

Aplicação web do Hackapel 2026 — Next.js, TypeScript e Tailwind.

## Rodando

```bash
npm install
npm run dev   # http://localhost:3000
```

Antes de abrir PR: `npm run format:check && npm run lint && npm run typecheck && npm test && npm run build`.

## Fluxo de trabalho

1. Crie uma branch a partir da `main` (`feat/...`, `fix/...`).
2. Abra um Pull Request com título no padrão Conventional Commits (`feat: ...`).
3. Aguarde os checks (`ci`, `CodeQL`, `pr-title`, `Vercel`) e 1 aprovação; o merge é sempre squash.
4. Releases: crie uma tag `vX.Y.Z` e o GitHub Release é gerado após aprovação do ambiente `production`.

Detalhes das regras em [docs/GOVERNANCA.md](docs/GOVERNANCA.md).
