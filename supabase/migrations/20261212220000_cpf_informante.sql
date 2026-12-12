-- CPF do informante (DEC-04, tarefa 1.9; desenho e revisão em docs/RFC-CPF.md).
--
-- Os dados pessoais ficam em private.informantes: sem rota REST, sem política e sem
-- GRANT. O acesso é só pelas funções abaixo (security definer).

-- ------------------------------------------------------------ validação
create function private.cpf_valido(p text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  s integer := 0;
  i integer;
  d1 integer;
  d2 integer;
begin
  if p is null or p !~ '^[0-9]{11}$' or p ~ '^(.)\1{10}$' then
    return false;
  end if;
  for i in 1..9 loop
    s := s + substr(p, i, 1)::integer * (11 - i);
  end loop;
  d1 := (s * 10) % 11;
  if d1 = 10 then d1 := 0; end if;
  s := 0;
  for i in 1..10 loop
    s := s + substr(p, i, 1)::integer * (12 - i);
  end loop;
  d2 := (s * 10) % 11;
  if d2 = 10 then d2 := 0; end if;
  return d1 = substr(p, 10, 1)::integer and d2 = substr(p, 11, 1)::integer;
end;
$$;
revoke execute on function private.cpf_valido(text) from public, anon, authenticated;

-- ---------------------------------------------------------------- tabela
create table private.informantes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nome_completo text not null check (char_length(btrim(nome_completo)) between 5 and 120),
  cpf text not null check (cpf ~ '^[0-9]{11}$'),
  telefone text not null check (telefone ~ '^[0-9]{10,11}$'),
  consentimento_em timestamptz not null default now(),
  verificacao text not null default 'pendente'
    check (verificacao in ('pendente', 'verificado', 'recusado')),
  criado_em timestamptz not null default now()
);
-- CPF recusado não bloqueia um novo cadastro com o mesmo número (R5/R6 do RFC).
create unique index informantes_cpf_idx on private.informantes (cpf)
  where verificacao <> 'recusado';
alter table private.informantes enable row level security;  -- sem política: ninguém lê direto
revoke all on private.informantes from public, anon, authenticated;

-- ---------------------------------------------------------- cadastro
create function public.cadastrar_informante(
  p_nome text, p_cpf text, p_telefone text, p_consentimento boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_nome text := btrim(coalesce(p_nome, ''));
  v_cpf text := regexp_replace(coalesce(p_cpf, ''), '[^0-9]', '', 'g');
  v_tel text := regexp_replace(coalesce(p_telefone, ''), '[^0-9]', '', 'g');
  v_atual text;
begin
  if v_uid is null then
    raise exception 'Entre na sua conta para se cadastrar como informante.';
  end if;
  if p_consentimento is distinct from true then
    raise exception 'É preciso aceitar o uso dos dados para a verificação.';
  end if;
  if char_length(v_nome) not between 5 and 120 then
    raise exception 'Informe o nome completo.';
  end if;
  if not private.cpf_valido(v_cpf) then
    raise exception 'CPF inválido.';
  end if;
  if v_tel !~ '^[0-9]{10,11}$' then
    raise exception 'Telefone inválido. Use DDD e número.';
  end if;

  select i.verificacao into v_atual from private.informantes i where i.user_id = v_uid;
  -- R5: depois de verificado, a identidade não muda por autoatendimento.
  if v_atual = 'verificado' then
    raise exception 'Seu cadastro já foi verificado. Fale com a Defesa Civil para alterá-lo.';
  end if;

  begin
    insert into private.informantes (user_id, nome_completo, cpf, telefone)
    values (v_uid, v_nome, v_cpf, v_tel)
    on conflict (user_id) do update
      set nome_completo = excluded.nome_completo,
          cpf = excluded.cpf,
          telefone = excluded.telefone,
          consentimento_em = now(),
          verificacao = 'pendente';
  exception when unique_violation then
    -- R2: a mensagem original traz o CPF; devolve uma genérica.
    raise exception 'Não foi possível concluir o cadastro. Se você já se cadastrou, fale com a Defesa Civil.';
  end;

  update public.profiles p
     set nome = coalesce(nullif(p.nome, ''), left(v_nome, 80))
   where p.id = v_uid;
  perform private.registrar_auditoria('cadastrar_informante', 'informantes', v_uid);
end;
$$;

create function public.meu_cadastro()
returns table (r_nome text, r_cpf_mascarado text, r_telefone text, r_verificacao text)
language sql
stable
security definer
set search_path = ''
as $$
  select i.nome_completo,
         '***.' || substr(i.cpf, 4, 3) || '.' || substr(i.cpf, 7, 3) || '-**',
         i.telefone,
         i.verificacao
    from private.informantes i
   where i.user_id = (select auth.uid());
$$;

-- --------------------------------------------------- Defesa Civil: leitura
create function public.listar_informantes_pendentes()
returns table (r_user uuid, r_nome text, r_telefone text, r_criado_em timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil vê os cadastros pendentes.';
  end if;
  return query
    select i.user_id, i.nome_completo, i.telefone, i.criado_em
      from private.informantes i
     where i.verificacao = 'pendente'
     order by i.criado_em;
end;
$$;

-- S2/S5: qualquer informante, com motivo e no máximo 30 leituras por hora.
create function public.ver_cpf_informante(p_user uuid, p_motivo text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_cpf text;
begin
  if not private.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil vê o CPF.';
  end if;
  if char_length(btrim(coalesce(p_motivo, ''))) < 10 then
    raise exception 'Informe o motivo da consulta (mínimo de 10 caracteres).';
  end if;
  if (
    select count(*) from public.auditoria a
     where a.ator = v_uid and a.acao = 'ver_cpf' and a.em > now() - interval '1 hour'
  ) >= 30 then
    raise exception 'Limite de 30 consultas de CPF por hora atingido.';
  end if;
  select i.cpf into v_cpf from private.informantes i where i.user_id = p_user;
  if v_cpf is null then
    raise exception 'Cadastro não encontrado.';
  end if;
  -- O CPF nunca vai para a auditoria; só o motivo.
  perform private.registrar_auditoria(
    'ver_cpf', 'informantes', p_user, jsonb_build_object('motivo', btrim(p_motivo))
  );
  return v_cpf;
end;
$$;

-- ----------------------------------------------- Defesa Civil: verificação
create function public.verificar_informante(p_user uuid, p_aprovar boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil verifica informantes.';
  end if;
  update private.informantes i
     set verificacao = case when p_aprovar then 'verificado' else 'recusado' end
   where i.user_id = p_user;
  if not found then
    raise exception 'Cadastro não encontrado.';
  end if;
  if p_aprovar then
    update public.profiles p set papel = 'informante'
     where p.id = p_user and p.papel = 'cidadao';
  else
    update public.profiles p set papel = 'cidadao'
     where p.id = p_user and p.papel in ('informante', 'coordenador');
  end if;
  perform private.registrar_auditoria(
    'verificar_informante', 'informantes', p_user, jsonb_build_object('aprovado', p_aprovar)
  );
end;
$$;

-- R4: informante e coordenador só existem com cadastro verificado.
create or replace function public.definir_papel(p_user uuid, p_papel text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil define papéis.';
  end if;
  if p_papel not in ('cidadao', 'informante', 'coordenador', 'defesa_civil') then
    raise exception 'Papel inválido.';
  end if;
  if p_papel in ('informante', 'coordenador') and not exists (
    select 1 from private.informantes i
     where i.user_id = p_user and i.verificacao = 'verificado'
  ) then
    raise exception 'O cadastro do informante precisa estar verificado antes de promovê-lo.';
  end if;
  update public.profiles p set papel = p_papel where p.id = p_user;
  if not found then
    raise exception 'Usuário não encontrado.';
  end if;
  perform private.registrar_auditoria(
    'definir_papel', 'profiles', p_user, jsonb_build_object('papel', p_papel)
  );
end;
$$;

-- ---------------------------------------------------------------- LGPD
-- R3: quem criou locais não apaga a identidade (a responsabilização é o motivo do CPF);
-- nesses casos a retenção segue até o prazo definido pela Defesa Civil.
create function public.excluir_meus_dados()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'Entre na sua conta.';
  end if;
  if exists (select 1 from public.locais l where l.criado_por = v_uid) then
    raise exception 'Seus dados não podem ser apagados enquanto houver locais criados por você. Fale com a Defesa Civil.';
  end if;
  delete from private.informantes i where i.user_id = v_uid;
  if not found then
    raise exception 'Você não tem cadastro de informante.';
  end if;
  update public.profiles p set papel = 'cidadao'
   where p.id = v_uid and p.papel in ('informante', 'coordenador');
  perform private.registrar_auditoria('excluir_dados', 'informantes', v_uid);
end;
$$;

-- ----------------------------------------------------------- permissões
revoke execute on function
  public.cadastrar_informante(text, text, text, boolean),
  public.meu_cadastro(),
  public.listar_informantes_pendentes(),
  public.ver_cpf_informante(uuid, text),
  public.verificar_informante(uuid, boolean),
  public.excluir_meus_dados()
  from public, anon;
grant execute on function
  public.cadastrar_informante(text, text, text, boolean),
  public.meu_cadastro(),
  public.listar_informantes_pendentes(),
  public.ver_cpf_informante(uuid, text),
  public.verificar_informante(uuid, boolean),
  public.excluir_meus_dados()
  to authenticated;
