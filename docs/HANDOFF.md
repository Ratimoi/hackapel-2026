# Handoff

Em 2026-12-12: #89, #92, #94, #96, #99 e #106 mergeados (privacidade, seed de tarefas, fotos, selo da comunidade, idempotência do offline e `allowedDevOrigins` no dev). As migrations até `20261213060000` estão no remoto; `p0.sql` remoto ok; `db advisors` só com os avisos esperados (SECURITY DEFINER e senha vazada desligada).

Aberto:

1. Deploy: a Vercel ainda bloqueia por limite diário (`api-deployments-free-per-day`, testado em 2026-12-12). Fix do "Doar tempo" (#93) e o resto da `main` não estão em produção; repetir `vercel deploy --prod` na `main`.
2. Seed de tarefas está no remoto com datas relativas a `now()`: reaplicar `supabase/seed.sql` quando expirarem.
3. Idempotência do offline (RF-13): feita no banco (#99, aplicada no remoto). Falta o Felipe usar `p_chave` na fila.
4. Dono: Felipe (#78) faz as telas das DEC-11, 12 e 14.
5. Sem dono técnico: Q4 e Q6 com a Defesa Civil, ligar a proteção contra senha vazada no Auth.
6. Não mexer sem decisão: juntar as 11 migrations, `release.yml`.
