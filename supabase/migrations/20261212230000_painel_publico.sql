-- Painel público de transparência (RF-12): totais por local, sem dados pessoais.
-- Medicamento fica de fora (RF-08). Não expõe autor nem coordenadores.
create function public.painel_publico()
returns table (
  r_local uuid,
  r_nome text,
  r_tipo text,
  r_origem text,
  r_meta integer,
  r_entregue integer,
  r_reservado integer,
  r_abertas integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select l.id, l.nome, l.tipo, l.origem,
         coalesce(sum(n.meta), 0)::integer,
         coalesce(sum(n.entregue), 0)::integer,
         coalesce(sum(n.reservado), 0)::integer,
         count(n.id) filter (
           where n.status = 'ativa' and n.validade > now() and n.entregue < n.meta
         )::integer
    from public.locais l
    left join public.necessidades n
           on n.local_id = l.id
          and n.categoria <> 'medicamento'
          and n.status <> 'removida'
   where l.status = 'ativo'
   group by l.id, l.nome, l.tipo, l.origem
   order by coalesce(sum(n.entregue), 0) desc, l.nome;
$$;
revoke execute on function public.painel_publico() from public;
grant execute on function public.painel_publico() to anon, authenticated;
