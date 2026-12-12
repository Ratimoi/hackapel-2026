-- Pontos importantes da revisão do núcleo P0 (agent-notes/revisao-nucleo-p0.md):
--   1. reservas sem prazo e sem limite (e sem cancelamento pela coordenação);
--   2. nome público derivado do e-mail (RNF-01);
--   3. selo oficial em dado simulado (princípio 9);
--   4. foto_path sem validação.

-- ------------------------------------------------- 1. reservas: prazo e limite
alter table public.reservas
  add column expira_em timestamptz not null default now() + interval '2 hours';

-- Libera reservas vencidas de uma necessidade. O chamador já deve ter travado a linha
-- da necessidade (FOR UPDATE).
create function private.liberar_vencidas(p_necessidade uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_qtd integer;
begin
  with vencidas as (
    update public.reservas r
       set status = 'cancelada'
     where r.necessidade_id = p_necessidade
       and r.status = 'reservada'
       and r.expira_em < now()
    returning r.quantidade
  )
  select coalesce(sum(vencidas.quantidade), 0) into v_qtd from vencidas;

  if v_qtd > 0 then
    update public.necessidades n
       set reservado = n.reservado - v_qtd
     where n.id = p_necessidade;
  end if;
end;
$$;
revoke execute on function private.liberar_vencidas(uuid) from public, anon, authenticated;

-- Libera as vencidas de todas as necessidades. Chamada pelo agendador (se disponível)
-- ou por qualquer usuário autenticado; é idempotente e só desfaz reservas já vencidas.
create function public.liberar_reservas_vencidas()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  v_total integer := 0;
begin
  for r in
    select distinct x.necessidade_id
      from public.reservas x
     where x.status = 'reservada' and x.expira_em < now()
  loop
    perform 1 from public.necessidades n where n.id = r.necessidade_id for update;
    perform private.liberar_vencidas(r.necessidade_id);
    v_total := v_total + 1;
  end loop;
  return v_total;
end;
$$;
revoke execute on function public.liberar_reservas_vencidas() from public, anon;
grant execute on function public.liberar_reservas_vencidas() to authenticated;

-- reservar: libera vencidas antes de calcular o saldo e limita reservas abertas por
-- usuário (5), para uma conta não esgotar a lista sozinha.
create or replace function public.reservar(p_necessidade uuid, p_quantidade integer)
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

  -- Serializa as reservas do mesmo usuário (o limite abaixo depende disso).
  perform pg_advisory_xact_lock(hashtextextended(v_uid::text, 0));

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

  insert into public.reservas (necessidade_id, user_id, quantidade, codigo)
  values (p_necessidade, v_uid, p_quantidade, v_codigo)
  returning id into v_id;
  update public.necessidades n
     set reservado = n.reservado + p_quantidade
   where n.id = p_necessidade;

  return query select v_id, v_codigo;
end;
$$;

-- cancelar_reserva: o dono, o coordenador do local e a Defesa Civil podem cancelar.
create or replace function public.cancelar_reserva(p_reserva uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_res public.reservas;
  v_local uuid;
begin
  select * into v_res from public.reservas r where r.id = p_reserva for update;
  if v_res.id is null then
    raise exception 'Reserva não encontrada.';
  end if;
  select n.local_id into v_local
    from public.necessidades n where n.id = v_res.necessidade_id for update;
  if not (
    v_res.user_id = v_uid
    or private.eh_defesa_civil()
    or private.eh_coordenador_do_local(v_local)
  ) then
    raise exception 'Reserva não encontrada.';
  end if;
  if v_res.status <> 'reservada' then
    raise exception 'Só reservas abertas podem ser canceladas.';
  end if;
  update public.reservas r set status = 'cancelada' where r.id = p_reserva;
  update public.necessidades n
     set reservado = n.reservado - v_res.quantidade
   where n.id = v_res.necessidade_id;
  if v_res.user_id is distinct from v_uid then
    perform private.registrar_auditoria(
      'cancelar_reserva_alheia', 'reservas', p_reserva,
      jsonb_build_object('quantidade', v_res.quantidade)
    );
  end if;
end;
$$;

-- Agendador, se a extensão estiver disponível. Sem ela, a liberação acontece a cada
-- reserva e por chamada a public.liberar_reservas_vencidas().
do $$
begin
  create extension if not exists pg_cron;
  perform cron.schedule(
    'liberar-reservas-vencidas', '* * * * *',
    'select public.liberar_reservas_vencidas()'
  );
exception when others then
  raise notice 'pg_cron indisponível (%); reservas vencidas são liberadas sob demanda.', sqlerrm;
end;
$$;

-- ---------------------------------------------- 2. nome não vem mais do e-mail
-- Corrige o que já foi gravado: autor público com o início do e-mail.
update public.locais l
   set autor_nome = 'Informante'
  from public.profiles p
  join auth.users u on u.id = p.id
 where l.criado_por = p.id
   and p.nome = split_part(u.email, '@', 1);
update public.profiles p
   set nome = null
  from auth.users u
 where u.id = p.id
   and p.nome = split_part(u.email, '@', 1);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nome)
  values (
    new.id,
    nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'nome', '')), 80), '')
  );
  return new;
end;
$$;

-- ----------------------------------------- 3. selo oficial só em dado não simulado
update public.locais set selo = 'informado'
 where origem = 'simulado' and selo = 'defesa_civil';
alter table public.locais
  add constraint locais_simulado_sem_selo_oficial
  check (origem <> 'simulado' or selo <> 'defesa_civil');

-- ------------------------------------------------------- 4. foto_path validado
create or replace function public.criar_local(
  p_tipo text,
  p_nome text,
  p_endereco text,
  p_lat double precision,
  p_lng double precision,
  p_foto_path text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_perfil public.profiles;
  v_id uuid;
begin
  select * into v_perfil from public.profiles p where p.id = v_uid;
  if v_uid is null or v_perfil.id is null then
    raise exception 'Entre na sua conta para criar um local.';
  end if;
  if v_perfil.papel not in ('informante', 'coordenador', 'defesa_civil') then
    raise exception 'Seu perfil não pode criar locais.';
  end if;
  if v_perfil.bloqueado_de_criar then
    raise exception 'Sua permissão para criar locais foi suspensa.';
  end if;
  if p_foto_path is null or btrim(p_foto_path) = '' then
    raise exception 'A foto do local é obrigatória.';
  end if;
  -- A foto precisa estar na pasta do próprio usuário (mesma regra da política de upload).
  if p_foto_path !~ ('^' || v_uid::text || '/[A-Za-z0-9._-]{1,120}$')
     or p_foto_path like '%..%' then
    raise exception 'Foto inválida. Envie a foto de novo.';
  end if;
  if p_endereco is null and (p_lat is null or p_lng is null) then
    raise exception 'Informe o endereço ou a localização no mapa.';
  end if;

  insert into public.locais
    (tipo, nome, endereco, lat, lng, foto_path, autor_nome, criado_por)
  values
    (p_tipo, btrim(p_nome), nullif(btrim(p_endereco), ''), p_lat, p_lng,
     p_foto_path, coalesce(nullif(split_part(v_perfil.nome, ' ', 1), ''), 'Informante'),
     v_uid)
  returning id into v_id;

  insert into public.coordenadores_local (local_id, user_id) values (v_id, v_uid);
  perform private.registrar_auditoria('criar_local', 'locais', v_id);
  return v_id;
end;
$$;
