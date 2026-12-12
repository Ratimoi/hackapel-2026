-- DEC-08: uma necessidade é urgente se foi marcada OU se vence em até 24 h com saldo aberto.
-- A regra é calculada aqui; a tela e a ordenação usam este campo e não recalculam.
-- Mesma assinatura e mesmo retorno de 20261212210000_lacunas_p0.sql, só muda `urgente`.
create or replace function public.necessidades_ativas(
  p_lat double precision default null,
  p_lng double precision default null
)
returns table (
  necessidade_id uuid,
  local_id uuid,
  item_nome text,
  meta_total integer,
  qtd_reservada integer,
  qtd_entregue integer,
  saldo integer,
  validade_em timestamptz,
  urgente boolean,
  origem text,
  distancia_km double precision
)
language sql
stable
security invoker
set search_path = ''
as $$
  select t.id, t.local_id, t.item, t.meta, t.reservado, t.entregue, t.saldo,
         t.validade, t.urgente, t.origem, t.distancia
    from (
      select n.id, n.local_id, n.item, n.meta, n.reservado, n.entregue,
             greatest(n.meta - n.reservado - n.entregue, 0) as saldo,
             n.validade,
             (n.urgente
              or (n.validade <= now() + interval '24 hours'
                  and n.meta - n.reservado - n.entregue > 0)) as urgente,
             n.origem,
             case when p_lat is not null and p_lng is not null
                       and l.lat is not null and l.lng is not null
                  then 2 * 6371 * asin(sqrt(least(1.0,
                         power(sin(radians(l.lat - p_lat) / 2), 2)
                         + cos(radians(p_lat)) * cos(radians(l.lat))
                           * power(sin(radians(l.lng - p_lng) / 2), 2))))
             end as distancia
        from public.necessidades n
        join public.locais l on l.id = n.local_id
       where n.status = 'ativa'
         and n.validade > now()
         and n.entregue < n.meta
         and n.categoria <> 'medicamento'
         and l.status = 'ativo'
    ) t
   order by t.urgente desc, t.distancia asc nulls last, t.validade asc;
$$;
