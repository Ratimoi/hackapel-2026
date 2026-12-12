-- Núcleo do hub de ajuda (REQUIREMENTS.md, RF-01 a RF-09).
--
-- Princípios:
--   * Toda escrita passa por funções (RPC) com validação e atomicidade (DEC-05).
--     As tabelas só têm política de SELECT; INSERT/UPDATE/DELETE diretos são negados.
--   * RLS em todas as tabelas expostas (RNF-02). Necessidade de medicamento só é
--     visível para a Defesa Civil, imposto no banco (RF-08).
--   * Nenhum CPF é guardado aqui: DEC-04 exige revisão de segurança antes.

-- ---------------------------------------------------------------- perfis
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text,
  papel text not null default 'cidadao'
    check (papel in ('cidadao', 'informante', 'coordenador', 'defesa_civil')),
  bloqueado_de_criar boolean not null default false,
  criado_em timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nome)
  values (new.id, nullif(split_part(new.email, '@', 1), ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------- helpers RLS
create function public.papel_atual()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select papel from public.profiles where id = (select auth.uid());
$$;

create function public.eh_defesa_civil()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.papel_atual() = 'defesa_civil', false);
$$;

-- ------------------------------------------------------------------ locais
create table public.locais (
  id uuid primary key default gen_random_uuid(),
  tipo text not null
    check (tipo in ('ponto_coleta', 'area_recuperacao', 'alojamento')),
  nome text not null check (char_length(btrim(nome)) between 3 and 120),
  endereco text check (endereco is null or char_length(endereco) <= 240),
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  foto_path text check (foto_path is null or char_length(foto_path) > 0),
  autor_nome text,
  criado_por uuid references auth.users (id) on delete set null,
  selo text not null default 'informado'
    check (selo in ('informado', 'comunidade', 'defesa_civil')),
  origem text not null default 'pendente'
    check (origem in ('real', 'simulado', 'pendente')),
  status text not null default 'ativo'
    check (status in ('ativo', 'pausado', 'removido')),
  criado_em timestamptz not null default now(),
  -- RF-01: precisa de localização (endereço ou coordenada); dados simulados
  -- (seed) podem não ter foto, os criados por usuário têm (garantido na função).
  constraint locais_localizacao check (
    endereco is not null or (lat is not null and lng is not null)
  )
);

create table public.coordenadores_local (
  local_id uuid not null references public.locais (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (local_id, user_id)
);
create index coordenadores_local_user_idx on public.coordenadores_local (user_id);

create function public.eh_coordenador_do_local(p_local uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.coordenadores_local
    where local_id = p_local and user_id = (select auth.uid())
  );
$$;

-- ------------------------------------------------------------ necessidades
create table public.necessidades (
  id uuid primary key default gen_random_uuid(),
  local_id uuid not null references public.locais (id) on delete cascade,
  item text not null check (char_length(btrim(item)) between 2 and 120),
  categoria text not null default 'geral' check (categoria in ('geral', 'medicamento')),
  meta integer not null check (meta > 0),
  reservado integer not null default 0 check (reservado >= 0),
  entregue integer not null default 0 check (entregue >= 0),
  validade timestamptz not null,
  status text not null default 'ativa' check (status in ('ativa', 'pausada', 'removida')),
  origem text not null default 'pendente'
    check (origem in ('real', 'simulado', 'pendente')),
  criado_em timestamptz not null default now(),
  -- RF-06: o saldo (meta - reservado - entregue) nunca fica negativo.
  constraint necessidades_saldo check (reservado + entregue <= meta)
);
create index necessidades_local_idx on public.necessidades (local_id);

-- Função usada pelas políticas de reservas para não recursar em RLS.
create function public.local_da_necessidade(p_necessidade uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select local_id from public.necessidades where id = p_necessidade;
$$;

-- ---------------------------------------------------------------- reservas
create table public.reservas (
  id uuid primary key default gen_random_uuid(),
  necessidade_id uuid not null references public.necessidades (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  quantidade integer not null check (quantidade > 0),
  codigo text not null check (codigo ~ '^[0-9]{6}$'),
  status text not null default 'reservada'
    check (status in ('reservada', 'entregue', 'cancelada')),
  criado_em timestamptz not null default now(),
  entregue_em timestamptz
);
create index reservas_necessidade_idx on public.reservas (necessidade_id);
create index reservas_user_idx on public.reservas (user_id);
-- Código único enquanto a reserva estiver aberta (RF-04).
create unique index reservas_codigo_aberto_idx
  on public.reservas (codigo) where status = 'reservada';

-- --------------------------------------------------------------- auditoria
create table public.auditoria (
  id bigint generated always as identity primary key,
  ator uuid references auth.users (id) on delete set null,
  acao text not null,
  entidade text not null,
  entidade_id uuid,
  detalhe jsonb,
  em timestamptz not null default now()
);

create function public.registrar_auditoria(
  p_acao text, p_entidade text, p_entidade_id uuid, p_detalhe jsonb default null
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.auditoria (ator, acao, entidade, entidade_id, detalhe)
  values ((select auth.uid()), p_acao, p_entidade, p_entidade_id, p_detalhe);
$$;

-- --------------------------------------------------------------------- RLS
alter table public.profiles enable row level security;
alter table public.locais enable row level security;
alter table public.coordenadores_local enable row level security;
alter table public.necessidades enable row level security;
alter table public.reservas enable row level security;
alter table public.auditoria enable row level security;

create policy profiles_select on public.profiles for select
  using (id = (select auth.uid()) or public.eh_defesa_civil());

create policy locais_select on public.locais for select
  using (
    status = 'ativo'
    or public.eh_defesa_civil()
    or public.eh_coordenador_do_local(id)
  );

create policy coordenadores_select on public.coordenadores_local for select
  using (user_id = (select auth.uid()) or public.eh_defesa_civil());

-- RF-08: medicamento só para a Defesa Civil, por qualquer rota de leitura.
create policy necessidades_select on public.necessidades for select
  using (
    public.eh_defesa_civil()
    or (
      categoria <> 'medicamento'
      and (
        public.eh_coordenador_do_local(local_id)
        or (
          status = 'ativa'
          and validade > now()
          and entregue < meta
          and exists (
            select 1 from public.locais l
            where l.id = necessidades.local_id and l.status = 'ativo'
          )
        )
      )
    )
  );

create policy reservas_select on public.reservas for select
  using (
    user_id = (select auth.uid())
    or public.eh_defesa_civil()
    or public.eh_coordenador_do_local(public.local_da_necessidade(necessidade_id))
  );

create policy auditoria_select on public.auditoria for select
  using (public.eh_defesa_civil());

-- Sem política de escrita: só as funções abaixo (security definer) escrevem.
revoke insert, update, delete, truncate on all tables in schema public
  from anon, authenticated;

-- ---------------------------------------------------------- RPC: locais
create function public.criar_local(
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
  select * into v_perfil from public.profiles where id = v_uid;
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
  perform public.registrar_auditoria('criar_local', 'locais', v_id);
  return v_id;
end;
$$;

create function public.alterar_status_local(p_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_local public.locais;
begin
  if p_status not in ('ativo', 'pausado', 'removido') then
    raise exception 'Status inválido.';
  end if;
  select * into v_local from public.locais where id = p_id for update;
  if v_local.id is null then
    raise exception 'Local não encontrado.';
  end if;
  if p_status = 'removido' and not public.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil remove locais.';
  end if;
  if not (public.eh_defesa_civil() or public.eh_coordenador_do_local(p_id)) then
    raise exception 'Sem permissão para alterar este local.';
  end if;

  update public.locais set status = p_status where id = p_id;

  -- RF-07: quem teve local removido perde a permissão de criar.
  if p_status = 'removido' and v_local.criado_por is not null then
    update public.profiles set bloqueado_de_criar = true where id = v_local.criado_por;
  end if;
  perform public.registrar_auditoria(
    'status_local', 'locais', p_id,
    jsonb_build_object('de', v_local.status, 'para', p_status)
  );
end;
$$;

create function public.editar_local(
  p_id uuid, p_nome text, p_endereco text, p_selo text, p_origem text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil edita locais.';
  end if;
  update public.locais
     set nome = coalesce(nullif(btrim(p_nome), ''), nome),
         endereco = coalesce(nullif(btrim(p_endereco), ''), endereco),
         selo = coalesce(p_selo, selo),
         origem = coalesce(p_origem, origem)
   where id = p_id;
  if not found then
    raise exception 'Local não encontrado.';
  end if;
  perform public.registrar_auditoria('editar_local', 'locais', p_id);
end;
$$;

-- ------------------------------------------------------ RPC: necessidades
create function public.criar_necessidade(
  p_local uuid,
  p_item text,
  p_categoria text,
  p_meta integer,
  p_validade timestamptz
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not (public.eh_defesa_civil() or public.eh_coordenador_do_local(p_local)) then
    raise exception 'Só o coordenador do local abre necessidades.';
  end if;
  if p_meta is null or p_meta <= 0 then
    raise exception 'A meta precisa ser maior que zero.';
  end if;
  if p_validade is null or p_validade <= now() then
    raise exception 'A validade precisa estar no futuro.';
  end if;
  if p_categoria not in ('geral', 'medicamento') then
    raise exception 'Categoria inválida.';
  end if;
  if not exists (select 1 from public.locais where id = p_local and status <> 'removido') then
    raise exception 'Local não encontrado.';
  end if;

  insert into public.necessidades (local_id, item, categoria, meta, validade)
  values (p_local, btrim(p_item), p_categoria, p_meta, p_validade)
  returning id into v_id;
  perform public.registrar_auditoria('criar_necessidade', 'necessidades', v_id);
  return v_id;
end;
$$;

create function public.alterar_status_necessidade(p_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nec public.necessidades;
begin
  if p_status not in ('ativa', 'pausada', 'removida') then
    raise exception 'Status inválido.';
  end if;
  select * into v_nec from public.necessidades where id = p_id for update;
  if v_nec.id is null then
    raise exception 'Necessidade não encontrada.';
  end if;
  if p_status = 'removida' and not public.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil remove necessidades.';
  end if;
  if not (public.eh_defesa_civil() or public.eh_coordenador_do_local(v_nec.local_id)) then
    raise exception 'Sem permissão para alterar esta necessidade.';
  end if;
  update public.necessidades set status = p_status where id = p_id;
  perform public.registrar_auditoria(
    'status_necessidade', 'necessidades', p_id,
    jsonb_build_object('de', v_nec.status, 'para', p_status)
  );
end;
$$;

create function public.editar_necessidade(
  p_id uuid, p_item text, p_meta integer, p_validade timestamptz
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nec public.necessidades;
begin
  select * into v_nec from public.necessidades where id = p_id for update;
  if v_nec.id is null then
    raise exception 'Necessidade não encontrada.';
  end if;
  if not (public.eh_defesa_civil() or public.eh_coordenador_do_local(v_nec.local_id)) then
    raise exception 'Sem permissão para editar esta necessidade.';
  end if;
  if p_meta is not null and p_meta < v_nec.reservado + v_nec.entregue then
    raise exception 'A meta não pode ficar abaixo do que já foi reservado ou entregue.';
  end if;
  if p_validade is not null and p_validade <= now() then
    raise exception 'A validade precisa estar no futuro.';
  end if;
  update public.necessidades
     set item = coalesce(nullif(btrim(p_item), ''), item),
         meta = coalesce(p_meta, meta),
         validade = coalesce(p_validade, validade)
   where id = p_id;
  perform public.registrar_auditoria('editar_necessidade', 'necessidades', p_id);
end;
$$;

-- ------------------------------------------------------- RPC: reservas
create function public.reservar(p_necessidade uuid, p_quantidade integer)
returns table (reserva_id uuid, codigo text)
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
  select * into v_nec from public.necessidades where id = p_necessidade for update;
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
  update public.necessidades set reservado = reservado + p_quantidade where id = p_necessidade;

  return query select v_id, v_codigo;
end;
$$;

create function public.cancelar_reserva(p_reserva uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_res public.reservas;
begin
  select * into v_res from public.reservas where id = p_reserva for update;
  if v_res.id is null or v_res.user_id <> (select auth.uid()) then
    raise exception 'Reserva não encontrada.';
  end if;
  if v_res.status <> 'reservada' then
    raise exception 'Só reservas abertas podem ser canceladas.';
  end if;
  perform 1 from public.necessidades where id = v_res.necessidade_id for update;
  update public.reservas set status = 'cancelada' where id = p_reserva;
  update public.necessidades
     set reservado = reservado - v_res.quantidade
   where id = v_res.necessidade_id;
end;
$$;

-- RF-05: confirma a entrega uma única vez, só pelo coordenador do local.
create function public.confirmar_entrega(p_codigo text)
returns table (item text, quantidade integer, entregue integer, meta integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_res public.reservas;
  v_nec public.necessidades;
begin
  select * into v_res
    from public.reservas
   where codigo = btrim(p_codigo) and status = 'reservada'
   for update;
  if v_res.id is null then
    raise exception 'Código inválido ou já utilizado.';
  end if;
  select * into v_nec from public.necessidades where id = v_res.necessidade_id for update;
  if not (public.eh_defesa_civil() or public.eh_coordenador_do_local(v_nec.local_id)) then
    raise exception 'Código inválido ou já utilizado.';
  end if;

  update public.reservas set status = 'entregue', entregue_em = now() where id = v_res.id;
  update public.necessidades
     set reservado = reservado - v_res.quantidade,
         entregue = entregue + v_res.quantidade
   where id = v_nec.id;
  perform public.registrar_auditoria(
    'confirmar_entrega', 'reservas', v_res.id,
    jsonb_build_object('quantidade', v_res.quantidade)
  );

  return query
    select n.item, v_res.quantidade, n.entregue, n.meta
      from public.necessidades n where n.id = v_nec.id;
end;
$$;

-- --------------------------------------------------------- RPC: papéis
create function public.definir_papel(p_user uuid, p_papel text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil define papéis.';
  end if;
  if p_papel not in ('cidadao', 'informante', 'coordenador', 'defesa_civil') then
    raise exception 'Papel inválido.';
  end if;
  update public.profiles set papel = p_papel where id = p_user;
  if not found then
    raise exception 'Usuário não encontrado.';
  end if;
  perform public.registrar_auditoria(
    'definir_papel', 'profiles', p_user, jsonb_build_object('papel', p_papel)
  );
end;
$$;

-- ----------------------------------------------------------- permissões
-- Funções de escrita: só usuários autenticados. Helpers de RLS: também anônimos
-- (retornam falso sem sessão).
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.papel_atual(),
  public.eh_defesa_civil(),
  public.eh_coordenador_do_local(uuid),
  public.local_da_necessidade(uuid)
  to anon, authenticated;
grant execute on function
  public.criar_local(text, text, text, double precision, double precision, text),
  public.alterar_status_local(uuid, text),
  public.editar_local(uuid, text, text, text, text),
  public.criar_necessidade(uuid, text, text, integer, timestamptz),
  public.alterar_status_necessidade(uuid, text),
  public.editar_necessidade(uuid, text, integer, timestamptz),
  public.reservar(uuid, integer),
  public.cancelar_reserva(uuid),
  public.confirmar_entrega(text),
  public.definir_papel(uuid, text)
  to authenticated;
-- registrar_auditoria e handle_new_user ficam sem EXECUTE para clientes.

-- ---------------------------------------------------------------- fotos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('locais-fotos', 'locais-fotos', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Bucket público: as URLs das fotos funcionam sem política de SELECT (e ninguém lista os arquivos).

-- Só quem pode criar locais envia fotos, e apenas na própria pasta (<uid>/arquivo).
create policy fotos_envio on storage.objects for insert to authenticated
  with check (
    bucket_id = 'locais-fotos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.papel_atual() in ('informante', 'coordenador', 'defesa_civil')
  );
