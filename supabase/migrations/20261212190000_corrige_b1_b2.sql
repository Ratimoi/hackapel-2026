-- Correções B1 e B2 da revisão do núcleo P0 (agent-notes/revisao-nucleo-p0.md).
--
-- B1: o coordenador do local conseguia reativar o que a Defesa Civil pausou ou removeu
--     (RF-07, DEC-01). Agora a decisão da Defesa Civil fica travada: só ela reativa.
-- B2: a Defesa Civil se bloqueava ao remover um local criado por ela mesma, e não havia
--     como desbloquear ninguém.

-- ------------------------------------------------------------------ B1: trava
alter table public.locais
  add column travado_pela_dc boolean not null default false;
alter table public.necessidades
  add column travado_pela_dc boolean not null default false;

-- Quem já estava pausado/removido antes desta migração não tem como saber quem decidiu;
-- por segurança, trata como decisão da Defesa Civil.
update public.locais set travado_pela_dc = true where status in ('pausado', 'removido');
update public.necessidades set travado_pela_dc = true where status in ('pausada', 'removida');

create or replace function public.alterar_status_local(p_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_local public.locais;
  v_dc boolean := private.eh_defesa_civil();
begin
  if p_status not in ('ativo', 'pausado', 'removido') then
    raise exception 'Status inválido.';
  end if;
  select * into v_local from public.locais l where l.id = p_id for update;
  if v_local.id is null then
    raise exception 'Local não encontrado.';
  end if;
  if p_status = 'removido' and not v_dc then
    raise exception 'Só a Defesa Civil remove locais.';
  end if;
  if not (v_dc or private.eh_coordenador_do_local(p_id)) then
    raise exception 'Sem permissão para alterar este local.';
  end if;
  -- B1: o que a Defesa Civil pausou ou removeu só ela reativa.
  if not v_dc and v_local.travado_pela_dc then
    raise exception 'Este local foi alterado pela Defesa Civil; só ela pode reativá-lo.';
  end if;

  update public.locais l
     set status = p_status,
         travado_pela_dc = v_dc and p_status <> 'ativo'
   where l.id = p_id;

  -- RF-07: quem teve local removido perde a permissão de criar. B2: a Defesa Civil não
  -- se pune ao remover um local que ela mesma criou.
  if p_status = 'removido' and v_local.criado_por is not null then
    update public.profiles p
       set bloqueado_de_criar = true
     where p.id = v_local.criado_por
       and p.papel <> 'defesa_civil';
  end if;
  perform private.registrar_auditoria(
    'status_local', 'locais', p_id,
    jsonb_build_object('de', v_local.status, 'para', p_status)
  );
end;
$$;

create or replace function public.alterar_status_necessidade(p_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nec public.necessidades;
  v_dc boolean := private.eh_defesa_civil();
begin
  if p_status not in ('ativa', 'pausada', 'removida') then
    raise exception 'Status inválido.';
  end if;
  select * into v_nec from public.necessidades n where n.id = p_id for update;
  if v_nec.id is null then
    raise exception 'Necessidade não encontrada.';
  end if;
  if p_status = 'removida' and not v_dc then
    raise exception 'Só a Defesa Civil remove necessidades.';
  end if;
  if not (v_dc or private.eh_coordenador_do_local(v_nec.local_id)) then
    raise exception 'Sem permissão para alterar esta necessidade.';
  end if;
  -- B1: o que a Defesa Civil pausou ou removeu só ela reativa.
  if not v_dc and v_nec.travado_pela_dc then
    raise exception 'Esta necessidade foi alterada pela Defesa Civil; só ela pode reativá-la.';
  end if;

  update public.necessidades n
     set status = p_status,
         travado_pela_dc = v_dc and p_status <> 'ativa'
   where n.id = p_id;
  perform private.registrar_auditoria(
    'status_necessidade', 'necessidades', p_id,
    jsonb_build_object('de', v_nec.status, 'para', p_status)
  );
end;
$$;

-- Editar uma necessidade travada pela Defesa Civil também é dela (evita estender a
-- validade de algo que ela pausou).
create or replace function public.editar_necessidade(
  p_id uuid, p_item text, p_meta integer, p_validade timestamptz
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nec public.necessidades;
  v_dc boolean := private.eh_defesa_civil();
begin
  select * into v_nec from public.necessidades n where n.id = p_id for update;
  if v_nec.id is null then
    raise exception 'Necessidade não encontrada.';
  end if;
  if not (v_dc or private.eh_coordenador_do_local(v_nec.local_id)) then
    raise exception 'Sem permissão para editar esta necessidade.';
  end if;
  if not v_dc and v_nec.travado_pela_dc then
    raise exception 'Esta necessidade foi alterada pela Defesa Civil; só ela pode editá-la.';
  end if;
  if p_meta is not null and p_meta < v_nec.reservado + v_nec.entregue then
    raise exception 'A meta não pode ficar abaixo do que já foi reservado ou entregue.';
  end if;
  if p_validade is not null and p_validade <= now() then
    raise exception 'A validade precisa estar no futuro.';
  end if;
  update public.necessidades n
     set item = coalesce(nullif(btrim(p_item), ''), n.item),
         meta = coalesce(p_meta, n.meta),
         validade = coalesce(p_validade, n.validade)
   where n.id = p_id;
  perform private.registrar_auditoria('editar_necessidade', 'necessidades', p_id);
end;
$$;

-- ------------------------------------------------------- B2: desbloquear
create function public.desbloquear_criacao(p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil desbloqueia a criação de locais.';
  end if;
  update public.profiles p set bloqueado_de_criar = false where p.id = p_user;
  if not found then
    raise exception 'Usuário não encontrado.';
  end if;
  perform private.registrar_auditoria('desbloquear_criacao', 'profiles', p_user);
end;
$$;

revoke execute on function public.desbloquear_criacao(uuid) from public, anon;
grant execute on function public.desbloquear_criacao(uuid) to authenticated;
