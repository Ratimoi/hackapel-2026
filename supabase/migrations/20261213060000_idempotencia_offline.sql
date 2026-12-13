-- RF-13 (offline): reservar e confirmar_entrega aceitam reenvio da mesma operação.
-- Contrato para o app: gerar um UUID por operação (crypto.randomUUID()) ao enfileirar,
-- guardá-lo na fila local e enviar o mesmo UUID em cada tentativa.
--   reservar(p_necessidade, p_quantidade, p_chave)  -> repetir com a mesma chave devolve a
--     mesma reserva e o mesmo código, sem reservar de novo.
--   confirmar_entrega(p_codigo, p_chave)            -> repetir com a mesma chave pelo mesmo
--     usuário devolve o mesmo resultado, sem entregar de novo.
-- Sem chave (null) o comportamento é o de antes.

alter table public.reservas
  add column chave_idempotencia uuid,
  add column confirmacao_chave uuid,
  add column confirmado_por uuid references auth.users (id) on delete set null;

create unique index reservas_chave_idx
  on public.reservas (user_id, chave_idempotencia) where chave_idempotencia is not null;
create unique index reservas_confirmacao_chave_idx
  on public.reservas (confirmado_por, confirmacao_chave) where confirmacao_chave is not null;

drop function public.reservar(uuid, integer);
drop function public.confirmar_entrega(text);

create function public.reservar(p_necessidade uuid, p_quantidade integer, p_chave uuid default null)
returns table (reserva_id uuid, codigo_reserva text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_nec public.necessidades;
  v_codigo text;
  v_id uuid;
  v_tentativas integer := 0;
  c_limite constant integer := 5;
begin
  if v_uid is null then
    raise exception 'Entre na sua conta para reservar.';
  end if;
  if p_quantidade is null or p_quantidade <= 0 then
    raise exception 'A quantidade precisa ser maior que zero.';
  end if;

  -- Serializa as reservas do mesmo usuário (o limite abaixo e a chave dependem disso).
  perform pg_advisory_xact_lock(hashtextextended(v_uid::text, 0));

  -- Reenvio da mesma operação: devolve a reserva já criada.
  if p_chave is not null then
    return query
      select r.id, r.codigo from public.reservas r
       where r.user_id = v_uid and r.chave_idempotencia = p_chave;
    if found then
      return;
    end if;
  end if;

  select * into v_nec from public.necessidades n where n.id = p_necessidade for update;
  if v_nec.id is null
     or v_nec.categoria = 'medicamento'
     or v_nec.status <> 'ativa'
     or v_nec.validade <= now()
     or not exists (
       select 1 from public.locais l where l.id = v_nec.local_id and l.status = 'ativo'
     ) then
    raise exception 'Esta necessidade não está disponível.';
  end if;

  perform private.liberar_vencidas(p_necessidade);
  select * into v_nec from public.necessidades n where n.id = p_necessidade;

  if p_quantidade > v_nec.meta - v_nec.reservado - v_nec.entregue then
    raise exception 'A quantidade excede o que ainda falta.';
  end if;
  if (
    select count(*) from public.reservas r
     where r.user_id = v_uid and r.status = 'reservada' and r.expira_em >= now()
  ) >= c_limite then
    raise exception 'Você já tem % reservas abertas. Entregue ou cancele alguma antes de reservar mais.', c_limite;
  end if;

  loop
    v_codigo := lpad(
      (abs(('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint)
        % 1000000)::text, 6, '0');
    exit when not exists (
      select 1 from public.reservas r where r.codigo = v_codigo and r.status = 'reservada'
    );
    v_tentativas := v_tentativas + 1;
    if v_tentativas > 20 then
      raise exception 'Não foi possível gerar o código. Tente novamente.';
    end if;
  end loop;

  insert into public.reservas (necessidade_id, user_id, quantidade, codigo, chave_idempotencia)
  values (p_necessidade, v_uid, p_quantidade, v_codigo, p_chave)
  returning id into v_id;
  update public.necessidades n
     set reservado = n.reservado + p_quantidade
   where n.id = p_necessidade;

  return query select v_id, v_codigo;
end;
$$;

create function public.confirmar_entrega(p_codigo text, p_chave uuid default null)
returns table (item_nome text, qtd_confirmada integer, total_entregue integer, total_meta integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_res public.reservas;
  v_nec public.necessidades;
begin
  if v_uid is null then
    raise exception 'Código inválido ou já utilizado.';
  end if;

  -- Reenvio da mesma operação: devolve o resultado da confirmação já feita.
  if p_chave is not null then
    select * into v_res from public.reservas r
     where r.confirmado_por = v_uid and r.confirmacao_chave = p_chave;
    if v_res.id is not null then
      return query
        select n.item, v_res.quantidade, n.entregue, n.meta
          from public.necessidades n where n.id = v_res.necessidade_id;
      return;
    end if;
  end if;

  select * into v_res
    from public.reservas r
   where r.codigo = btrim(p_codigo) and r.status = 'reservada'
   for update;
  if v_res.id is null then
    raise exception 'Código inválido ou já utilizado.';
  end if;
  select * into v_nec from public.necessidades n where n.id = v_res.necessidade_id for update;
  if not (private.eh_defesa_civil() or private.eh_coordenador_do_local(v_nec.local_id)) then
    raise exception 'Código inválido ou já utilizado.';
  end if;

  update public.reservas r
     set status = 'entregue', entregue_em = now(),
         confirmado_por = v_uid, confirmacao_chave = p_chave
   where r.id = v_res.id;
  update public.necessidades n
     set reservado = n.reservado - v_res.quantidade,
         entregue = n.entregue + v_res.quantidade
   where n.id = v_nec.id;
  perform private.registrar_auditoria(
    'confirmar_entrega', 'reservas', v_res.id,
    jsonb_build_object('quantidade', v_res.quantidade)
  );

  return query
    select n.item, v_res.quantidade, n.entregue, n.meta
      from public.necessidades n where n.id = v_nec.id;
end;
$$;

revoke execute on function public.reservar(uuid, integer, uuid) from public, anon;
revoke execute on function public.confirmar_entrega(text, uuid) from public, anon;
grant execute on function public.reservar(uuid, integer, uuid) to authenticated;
grant execute on function public.confirmar_entrega(text, uuid) to authenticated;
