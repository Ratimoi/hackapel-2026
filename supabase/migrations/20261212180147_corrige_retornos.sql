-- As colunas de retorno de confirmar_entrega (item, entregue, meta) tinham o mesmo nome
-- das colunas de public.necessidades e deixavam o UPDATE ambíguo (42702). Renomeadas;
-- reservar() ganha o mesmo cuidado (codigo -> codigo_reserva).

drop function public.confirmar_entrega(text);
drop function public.reservar(uuid, integer);

create function public.reservar(p_necessidade uuid, p_quantidade integer)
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
begin
  if v_uid is null then
    raise exception 'Entre na sua conta para reservar.';
  end if;
  if p_quantidade is null or p_quantidade <= 0 then
    raise exception 'A quantidade precisa ser maior que zero.';
  end if;

  -- Trava a linha: reservas concorrentes na mesma necessidade são serializadas (RF-04).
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
  if p_quantidade > v_nec.meta - v_nec.reservado - v_nec.entregue then
    raise exception 'A quantidade excede o que ainda falta.';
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

  insert into public.reservas (necessidade_id, user_id, quantidade, codigo)
  values (p_necessidade, v_uid, p_quantidade, v_codigo)
  returning id into v_id;
  update public.necessidades n
     set reservado = n.reservado + p_quantidade
   where n.id = p_necessidade;

  return query select v_id, v_codigo;
end;
$$;

create function public.confirmar_entrega(p_codigo text)
returns table (item_nome text, qtd_confirmada integer, total_entregue integer, total_meta integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_res public.reservas;
  v_nec public.necessidades;
begin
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
     set status = 'entregue', entregue_em = now()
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

revoke execute on function public.reservar(uuid, integer) from public, anon;
revoke execute on function public.confirmar_entrega(text) from public, anon;
grant execute on function public.reservar(uuid, integer) to authenticated;
grant execute on function public.confirmar_entrega(text) to authenticated;
