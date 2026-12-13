-- LGPD: excluir_meus_dados também apaga a cópia do nome em profiles.nome
-- (antes só apagava o cadastro de informante). Mesma assinatura: create or replace.
create or replace function public.excluir_meus_dados()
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
  update public.profiles p
     set papel = case when p.papel in ('informante', 'coordenador')
                      then 'cidadao' else p.papel end,
         nome = null
   where p.id = v_uid;
  perform private.registrar_auditoria('excluir_dados', 'informantes', v_uid);
end;
$$;
