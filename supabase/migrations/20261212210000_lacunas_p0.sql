-- Lacunas do P0 apontadas na auditoria de 2026-12-12 (docs/PROJETO.md, "Situação do P0"):
--   RF-02  criar_necessidade respeita bloqueado_de_criar e valida item/categoria com mensagem clara;
--   RF-03  consulta pública ordenada por urgência e distância (necessidades_ativas);
--   RF-09  dado real exige fonte e data de verificação;
--   pendência: tabelas futuras não nascem com escrita para anon/authenticated.

-- ------------------------------------------- pendência: privilégios padrão
alter default privileges in schema public
  revoke insert, update, delete, truncate on tables from anon, authenticated;

-- ------------------------------------------------------------ RF-09: fonte
alter table public.locais
  add column fonte text check (fonte is null or char_length(btrim(fonte)) between 3 and 240),
  add column verificado_em timestamptz;
alter table public.necessidades
  add column fonte text check (fonte is null or char_length(btrim(fonte)) between 3 and 240),
  add column verificado_em timestamptz;

-- Dado "real" sem fonte e data não tem como cumprir o critério do RF-09.
update public.locais set origem = 'pendente'
 where origem = 'real' and (fonte is null or verificado_em is null);
update public.necessidades set origem = 'pendente'
 where origem = 'real' and (fonte is null or verificado_em is null);

alter table public.locais
  add constraint locais_real_com_fonte
  check (origem <> 'real' or (fonte is not null and verificado_em is not null));
alter table public.necessidades
  add constraint necessidades_real_com_fonte
  check (origem <> 'real' or (fonte is not null and verificado_em is not null));

-- Só a Defesa Civil classifica a origem; "real" exige fonte.
create function public.definir_origem(
  p_entidade text, p_id uuid, p_origem text, p_fonte text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fonte text := nullif(btrim(p_fonte), '');
begin
  if not private.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil classifica a origem dos dados.';
  end if;
  if p_origem not in ('real', 'simulado', 'pendente') then
    raise exception 'Origem inválida.';
  end if;
  if p_origem = 'real' and (v_fonte is null or char_length(v_fonte) < 3) then
    raise exception 'Dado real precisa informar a fonte.';
  end if;
  if p_entidade = 'local' then
    update public.locais l
       set origem = p_origem,
           fonte = case when p_origem = 'real' then v_fonte end,
           verificado_em = case when p_origem = 'real' then now() end,
           selo = case when p_origem = 'simulado' and l.selo = 'defesa_civil'
                       then 'informado' else l.selo end
     where l.id = p_id;
  elsif p_entidade = 'necessidade' then
    update public.necessidades n
       set origem = p_origem,
           fonte = case when p_origem = 'real' then v_fonte end,
           verificado_em = case when p_origem = 'real' then now() end
     where n.id = p_id;
  else
    raise exception 'Entidade inválida.';
  end if;
  if not found then
    raise exception 'Registro não encontrado.';
  end if;
  perform private.registrar_auditoria(
    'definir_origem', case p_entidade when 'local' then 'locais' else 'necessidades' end,
    p_id, jsonb_build_object('origem', p_origem, 'fonte', v_fonte)
  );
end;
$$;
revoke execute on function public.definir_origem(text, uuid, text, text) from public, anon;
grant execute on function public.definir_origem(text, uuid, text, text) to authenticated;

-- editar_local não muda mais a origem (passa por definir_origem, que exige fonte).
drop function public.editar_local(uuid, text, text, text, text);
create function public.editar_local(p_id uuid, p_nome text, p_endereco text, p_selo text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_local public.locais;
begin
  if not private.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil edita locais.';
  end if;
  if p_selo is not null and p_selo not in ('informado', 'comunidade', 'defesa_civil') then
    raise exception 'Selo inválido.';
  end if;
  select * into v_local from public.locais l where l.id = p_id for update;
  if v_local.id is null then
    raise exception 'Local não encontrado.';
  end if;
  if p_selo = 'defesa_civil' and v_local.origem = 'simulado' then
    raise exception 'Dado simulado não pode receber o selo da Defesa Civil.';
  end if;
  update public.locais l
     set nome = coalesce(nullif(btrim(p_nome), ''), l.nome),
         endereco = coalesce(nullif(btrim(p_endereco), ''), l.endereco),
         selo = coalesce(p_selo, l.selo)
   where l.id = p_id;
  perform private.registrar_auditoria('editar_local', 'locais', p_id);
end;
$$;
revoke execute on function public.editar_local(uuid, text, text, text) from public, anon;
grant execute on function public.editar_local(uuid, text, text, text) to authenticated;

-- ------------------------------------------------- RF-02: criar_necessidade
alter table public.necessidades
  add column urgente boolean not null default false;

drop function public.criar_necessidade(uuid, text, text, integer, timestamptz);
create function public.criar_necessidade(
  p_local uuid,
  p_item text,
  p_categoria text,
  p_meta integer,
  p_validade timestamptz,
  p_urgente boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_item text := btrim(coalesce(p_item, ''));
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'Entre na sua conta para abrir uma necessidade.';
  end if;
  if not (private.eh_defesa_civil() or private.eh_coordenador_do_local(p_local)) then
    raise exception 'Só o coordenador do local abre necessidades.';
  end if;
  -- Quem perdeu a permissão de criar (RF-07) não abre necessidades; a Defesa Civil não se bloqueia.
  if exists (
    select 1 from public.profiles p
     where p.id = v_uid and p.bloqueado_de_criar and p.papel <> 'defesa_civil'
  ) then
    raise exception 'Sua permissão para criar foi suspensa.';
  end if;
  if char_length(v_item) < 2 or char_length(v_item) > 120 then
    raise exception 'O nome do item precisa ter entre 2 e 120 caracteres.';
  end if;
  if p_meta is null or p_meta <= 0 then
    raise exception 'A meta precisa ser maior que zero.';
  end if;
  if p_validade is null or p_validade <= now() then
    raise exception 'A validade precisa estar no futuro.';
  end if;
  if p_categoria is null or p_categoria not in ('geral', 'medicamento') then
    raise exception 'Categoria inválida.';
  end if;
  if not exists (
    select 1 from public.locais l where l.id = p_local and l.status <> 'removido'
  ) then
    raise exception 'Local não encontrado.';
  end if;

  insert into public.necessidades (local_id, item, categoria, meta, validade, urgente)
  values (p_local, v_item, p_categoria, p_meta, p_validade, coalesce(p_urgente, false))
  returning id into v_id;
  perform private.registrar_auditoria('criar_necessidade', 'necessidades', v_id);
  return v_id;
end;
$$;
revoke execute on function public.criar_necessidade(uuid, text, text, integer, timestamptz, boolean)
  from public, anon;
grant execute on function public.criar_necessidade(uuid, text, text, integer, timestamptz, boolean)
  to authenticated;

-- Mensagens claras em criar_local para o que antes estourava constraint.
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
  if p_tipo is null or p_tipo not in ('ponto_coleta', 'area_recuperacao', 'alojamento') then
    raise exception 'Tipo de local inválido.';
  end if;
  if char_length(btrim(coalesce(p_nome, ''))) not between 3 and 120 then
    raise exception 'O nome do local precisa ter entre 3 e 120 caracteres.';
  end if;
  if char_length(coalesce(p_endereco, '')) > 240 then
    raise exception 'O endereço pode ter no máximo 240 caracteres.';
  end if;
  if (p_lat is not null and p_lat not between -90 and 90)
     or (p_lng is not null and p_lng not between -180 and 180)
     or ((p_lat is null) <> (p_lng is null)) then
    raise exception 'Localização inválida.';
  end if;
  if p_foto_path is null or btrim(p_foto_path) = '' then
    raise exception 'A foto do local é obrigatória.';
  end if;
  if p_foto_path !~ ('^' || v_uid::text || '/[A-Za-z0-9._-]{1,120}$')
     or p_foto_path like '%..%' then
    raise exception 'Foto inválida. Envie a foto de novo.';
  end if;
  if nullif(btrim(coalesce(p_endereco, '')), '') is null and p_lat is null then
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

-- ----------------------------------------- RF-03/06: lista pública ordenada
-- SECURITY INVOKER: a RLS continua valendo. Os filtros repetem as regras da política
-- porque coordenadores e a Defesa Civil enxergam mais linhas que o público.
-- Ordem: urgentes primeiro, depois mais perto (quando há localização), depois vencimento.
create function public.necessidades_ativas(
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
  select n.id, n.local_id, n.item, n.meta, n.reservado, n.entregue,
         greatest(n.meta - n.reservado - n.entregue, 0), n.validade, n.urgente, n.origem,
         case when p_lat is not null and p_lng is not null
                   and l.lat is not null and l.lng is not null
              then 2 * 6371 * asin(sqrt(least(1.0,
                     power(sin(radians(l.lat - p_lat) / 2), 2)
                     + cos(radians(p_lat)) * cos(radians(l.lat))
                       * power(sin(radians(l.lng - p_lng) / 2), 2))))
         end
    from public.necessidades n
    join public.locais l on l.id = n.local_id
   where n.status = 'ativa'
     and n.validade > now()
     and n.entregue < n.meta
     and n.categoria <> 'medicamento'
     and l.status = 'ativo'
   order by n.urgente desc, 11 asc nulls last, n.validade asc;
$$;
revoke execute on function public.necessidades_ativas(double precision, double precision)
  from public;
grant execute on function public.necessidades_ativas(double precision, double precision)
  to anon, authenticated;
