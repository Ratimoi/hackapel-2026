-- Base das próximas fases (issue #37, item 4) e sinais da IA de apoio (issue #38, item 3).
--   RF-10: tarefas de voluntariado com vagas, inscrição e check-in por código.
--   RF-16: entrada avulsa (entrega não confirmada), confirmada depois em lote.
--   RF-15: sinais (duplicado / fora do padrão) gravados para a Defesa Civil.
-- Toda escrita passa por RPC com `for update`; as tabelas só têm SELECT. As RPCs são
-- idempotentes (repetir a chamada não duplica nem estoura o saldo), requisito do modo offline (RF-13).

-- ---------------------------------------------------------------- tabelas
create table public.tarefas (
  id uuid primary key default gen_random_uuid(),
  local_id uuid not null references public.locais (id) on delete cascade,
  titulo text not null check (char_length(btrim(titulo)) between 2 and 120),
  vagas integer not null check (vagas > 0),
  inscritas integer not null default 0 check (inscritas >= 0),
  inicio timestamptz not null,
  fim timestamptz not null,
  status text not null default 'ativa' check (status in ('ativa', 'cancelada')),
  origem text not null default 'pendente' check (origem in ('real', 'simulado', 'pendente')),
  criado_em timestamptz not null default now(),
  constraint tarefas_periodo check (fim > inicio),
  constraint tarefas_vagas check (inscritas <= vagas)
);

create table public.inscricoes_tarefa (
  id uuid primary key default gen_random_uuid(),
  tarefa_id uuid not null references public.tarefas (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  codigo text not null check (codigo ~ '^[0-9]{6}$'),
  status text not null default 'inscrita' check (status in ('inscrita', 'presente', 'cancelada')),
  criado_em timestamptz not null default now(),
  presente_em timestamptz
);
-- Uma inscrição viva por pessoa e tarefa (inscrever de novo devolve a mesma).
create unique index inscricoes_tarefa_viva on public.inscricoes_tarefa (tarefa_id, user_id)
  where status <> 'cancelada';
create unique index inscricoes_tarefa_codigo on public.inscricoes_tarefa (codigo)
  where status = 'inscrita';

create table public.entregas_avulsas (
  id uuid primary key default gen_random_uuid(),
  necessidade_id uuid not null references public.necessidades (id) on delete cascade,
  quantidade integer not null check (quantidade > 0),
  observacao text check (observacao is null or char_length(observacao) <= 200),
  registrado_por uuid references auth.users (id) on delete set null,
  status text not null default 'nao_confirmada'
    check (status in ('nao_confirmada', 'confirmada', 'descartada')),
  criado_em timestamptz not null default now(),
  confirmada_em timestamptz
);

create table public.sinais (
  id uuid primary key default gen_random_uuid(),
  chave text not null unique,
  tipo text not null check (tipo in ('duplicado', 'fora_do_padrao')),
  ids uuid[] not null,
  explicacao text not null check (char_length(explicacao) <= 500),
  origem text not null default 'regras' check (origem in ('regras', 'ia')),
  status text not null default 'aberto' check (status in ('aberto', 'resolvido', 'descartado')),
  criado_em timestamptz not null default now()
);

alter table public.tarefas enable row level security;
alter table public.inscricoes_tarefa enable row level security;
alter table public.entregas_avulsas enable row level security;
alter table public.sinais enable row level security;

-- ---------------------------------------------------------------- leitura
create policy tarefas_select on public.tarefas for select
  using (
    private.eh_defesa_civil()
    or private.eh_coordenador_do_local(local_id)
    or (
      status = 'ativa'
      and fim > now()
      and exists (
        select 1 from public.locais l where l.id = tarefas.local_id and l.status = 'ativo'
      )
    )
  );

create policy inscricoes_select on public.inscricoes_tarefa for select
  using (
    user_id = (select auth.uid())
    or private.eh_defesa_civil()
    or exists (
      select 1 from public.tarefas t
       where t.id = inscricoes_tarefa.tarefa_id and private.eh_coordenador_do_local(t.local_id)
    )
  );

create policy avulsas_select on public.entregas_avulsas for select
  using (
    private.eh_defesa_civil()
    or private.eh_coordenador_do_local(private.local_da_necessidade(necessidade_id))
  );

create policy sinais_select on public.sinais for select
  using (private.eh_defesa_civil());

-- ---------------------------------------------------------------- tarefas (RF-10)
create function public.criar_tarefa(
  p_local uuid, p_titulo text, p_vagas integer, p_inicio timestamptz, p_fim timestamptz
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not (private.eh_defesa_civil() or private.eh_coordenador_do_local(p_local)) then
    raise exception 'Sem permissão para criar tarefas neste local.';
  end if;
  if not exists (select 1 from public.locais l where l.id = p_local and l.status = 'ativo') then
    raise exception 'Local indisponível.';
  end if;
  if p_titulo is null or char_length(btrim(p_titulo)) < 2 then
    raise exception 'Informe o título da tarefa.';
  end if;
  if p_vagas is null or p_vagas <= 0 then
    raise exception 'O número de vagas precisa ser maior que zero.';
  end if;
  if p_inicio is null or p_fim is null or p_fim <= p_inicio then
    raise exception 'O horário de fim precisa ser depois do início.';
  end if;
  if p_fim <= now() then
    raise exception 'A tarefa precisa terminar no futuro.';
  end if;

  insert into public.tarefas (local_id, titulo, vagas, inicio, fim)
  values (p_local, btrim(p_titulo), p_vagas, p_inicio, p_fim)
  returning id into v_id;
  perform private.registrar_auditoria('criar_tarefa', 'tarefas', v_id);
  return v_id;
end;
$$;

create function public.inscrever_tarefa(p_tarefa uuid)
returns table (inscricao_id uuid, codigo_inscricao text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_t public.tarefas;
  v_ins public.inscricoes_tarefa;
  v_codigo text;
  v_id uuid;
  v_tentativas integer := 0;
begin
  if v_uid is null then
    raise exception 'Entre na sua conta para se inscrever.';
  end if;

  -- Trava a tarefa: inscrições concorrentes são serializadas e nunca passam das vagas.
  select * into v_t from public.tarefas where id = p_tarefa for update;
  if v_t.id is null
     or v_t.status <> 'ativa'
     or v_t.fim <= now()
     or not exists (select 1 from public.locais l where l.id = v_t.local_id and l.status = 'ativo') then
    raise exception 'Esta tarefa não está disponível.';
  end if;

  -- Idempotente: quem já está inscrito recebe a mesma inscrição.
  select * into v_ins from public.inscricoes_tarefa i
   where i.tarefa_id = p_tarefa and i.user_id = v_uid and i.status <> 'cancelada';
  if v_ins.id is not null then
    return query select v_ins.id, v_ins.codigo;
    return;
  end if;

  if v_t.inscritas >= v_t.vagas then
    raise exception 'Não há mais vagas nesta tarefa.';
  end if;

  loop
    v_codigo := lpad(
      (abs(('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint)
        % 1000000)::text, 6, '0');
    exit when not exists (
      select 1 from public.inscricoes_tarefa i where i.codigo = v_codigo and i.status = 'inscrita'
    );
    v_tentativas := v_tentativas + 1;
    if v_tentativas > 20 then
      raise exception 'Não foi possível gerar o código. Tente novamente.';
    end if;
  end loop;

  insert into public.inscricoes_tarefa (tarefa_id, user_id, codigo)
  values (p_tarefa, v_uid, v_codigo)
  returning id into v_id;
  update public.tarefas set inscritas = inscritas + 1 where id = p_tarefa;
  return query select v_id, v_codigo;
end;
$$;

create function public.cancelar_inscricao(p_inscricao uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ins public.inscricoes_tarefa;
begin
  select * into v_ins from public.inscricoes_tarefa where id = p_inscricao for update;
  if v_ins.id is null or v_ins.user_id <> (select auth.uid()) then
    raise exception 'Inscrição não encontrada.';
  end if;
  if v_ins.status = 'cancelada' then
    return;  -- idempotente
  end if;
  if v_ins.status <> 'inscrita' then
    raise exception 'Só inscrições abertas podem ser canceladas.';
  end if;
  perform 1 from public.tarefas where id = v_ins.tarefa_id for update;
  update public.inscricoes_tarefa set status = 'cancelada' where id = p_inscricao;
  update public.tarefas set inscritas = inscritas - 1 where id = v_ins.tarefa_id;
end;
$$;

create function public.fazer_checkin(p_codigo text)
returns table (titulo_tarefa text, presentes integer, vagas_total integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ins public.inscricoes_tarefa;
  v_t public.tarefas;
begin
  select * into v_ins from public.inscricoes_tarefa i
   where i.codigo = btrim(p_codigo) and i.status = 'inscrita'
   for update;
  if v_ins.id is null then
    raise exception 'Código inválido ou já utilizado.';
  end if;
  select * into v_t from public.tarefas t where t.id = v_ins.tarefa_id for update;
  if not (private.eh_defesa_civil() or private.eh_coordenador_do_local(v_t.local_id)) then
    raise exception 'Código inválido ou já utilizado.';
  end if;
  if v_t.status <> 'ativa' or v_t.fim <= now() then
    raise exception 'Esta tarefa já foi encerrada.';
  end if;

  update public.inscricoes_tarefa set status = 'presente', presente_em = now() where id = v_ins.id;
  perform private.registrar_auditoria('fazer_checkin', 'inscricoes_tarefa', v_ins.id);

  return query
    select v_t.titulo,
           (select count(*)::integer from public.inscricoes_tarefa i
             where i.tarefa_id = v_t.id and i.status = 'presente'),
           v_t.vagas;
end;
$$;

-- ---------------------------------------------------------------- entrada avulsa (RF-16)
create function public.registrar_entrada_avulsa(
  p_necessidade uuid, p_quantidade integer, p_observacao text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nec public.necessidades;
  v_id uuid;
begin
  select * into v_nec from public.necessidades where id = p_necessidade for update;
  if v_nec.id is null then
    raise exception 'Necessidade não encontrada.';
  end if;
  if not (private.eh_defesa_civil() or private.eh_coordenador_do_local(v_nec.local_id)) then
    raise exception 'Sem permissão para registrar entradas neste local.';
  end if;
  if p_quantidade is null or p_quantidade <= 0 then
    raise exception 'A quantidade precisa ser maior que zero.';
  end if;

  -- Não mexe nos contadores: a entrega só conta como entregue depois de confirmada.
  insert into public.entregas_avulsas (necessidade_id, quantidade, observacao, registrado_por)
  values (p_necessidade, p_quantidade, nullif(btrim(p_observacao), ''), (select auth.uid()))
  returning id into v_id;
  perform private.registrar_auditoria('entrada_avulsa', 'entregas_avulsas', v_id,
    jsonb_build_object('quantidade', p_quantidade));
  return v_id;
end;
$$;

create function public.confirmar_avulsas(p_ids uuid[])
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_av public.entregas_avulsas;
  v_nec public.necessidades;
  v_total integer := 0;
begin
  -- Ordem fixa evita deadlock entre lotes concorrentes.
  for v_av in
    select * from public.entregas_avulsas a
     where a.id = any (p_ids) and a.status = 'nao_confirmada'
     order by a.necessidade_id, a.id
     for update
  loop
    select * into v_nec from public.necessidades n where n.id = v_av.necessidade_id for update;
    if not (private.eh_defesa_civil() or private.eh_coordenador_do_local(v_nec.local_id)) then
      raise exception 'Sem permissão para confirmar estas entradas.';
    end if;
    if v_av.quantidade > v_nec.meta - v_nec.reservado - v_nec.entregue then
      raise exception 'A entrada de % unidade(s) de % excede o que ainda falta.',
        v_av.quantidade, v_nec.item;
    end if;
    update public.necessidades n set entregue = n.entregue + v_av.quantidade where n.id = v_nec.id;
    update public.entregas_avulsas a
       set status = 'confirmada', confirmada_em = now()
     where a.id = v_av.id;
    v_total := v_total + 1;
  end loop;
  if v_total > 0 then
    perform private.registrar_auditoria('confirmar_avulsas', 'entregas_avulsas', null,
      jsonb_build_object('confirmadas', v_total));
  end if;
  return v_total;  -- ids já confirmados são ignorados (idempotente)
end;
$$;

-- ---------------------------------------------------------------- sinais (RF-15)
create function public.registrar_sinais(p_sinais jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  s jsonb;
  v_ids uuid[];
  v_chave text;
  v_novos integer := 0;
  v_linhas integer;
begin
  if not private.eh_defesa_civil() then
    raise exception 'Somente a Defesa Civil registra sinais.';
  end if;
  if jsonb_typeof(p_sinais) <> 'array' or jsonb_array_length(p_sinais) > 200 then
    raise exception 'Formato de sinais inválido.';
  end if;
  for s in select * from jsonb_array_elements(p_sinais) loop
    select array_agg(x::uuid order by x) into v_ids from jsonb_array_elements_text(s -> 'ids') x;
    v_chave := (s ->> 'tipo') || ':' || array_to_string(v_ids, ',');
    insert into public.sinais (chave, tipo, ids, explicacao, origem)
    values (v_chave, s ->> 'tipo', v_ids, left(s ->> 'explicacao', 500),
            coalesce(s ->> 'origem', 'regras'))
    on conflict (chave) do nothing;  -- o mesmo sinal não se repete
    get diagnostics v_linhas = row_count;
    v_novos := v_novos + v_linhas;
  end loop;
  return v_novos;
end;
$$;

-- ---------------------------------------------------------------- permissões
revoke execute on function
  public.criar_tarefa(uuid, text, integer, timestamptz, timestamptz),
  public.inscrever_tarefa(uuid),
  public.cancelar_inscricao(uuid),
  public.fazer_checkin(text),
  public.registrar_entrada_avulsa(uuid, integer, text),
  public.confirmar_avulsas(uuid[]),
  public.registrar_sinais(jsonb)
  from public, anon;
grant execute on function
  public.criar_tarefa(uuid, text, integer, timestamptz, timestamptz),
  public.inscrever_tarefa(uuid),
  public.cancelar_inscricao(uuid),
  public.fazer_checkin(text),
  public.registrar_entrada_avulsa(uuid, integer, text),
  public.confirmar_avulsas(uuid[]),
  public.registrar_sinais(jsonb)
  to authenticated;
