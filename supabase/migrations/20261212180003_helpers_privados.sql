-- Move os helpers de RLS e a auditoria para o schema `private`.
--
-- Motivo (advisor `anon_security_definer_function_executable`): funções em
-- `public` viram endpoints /rest/v1/rpc/* chamáveis por qualquer visitante.
-- `local_da_necessidade(uuid)` devolveria o local de qualquer necessidade, inclusive
-- de medicamento (RF-08). Em `private` (não exposto pela API) elas continuam
-- utilizáveis pelas políticas RLS e pelas funções, mas não por RPC.

create schema if not exists private;
grant usage on schema private to anon, authenticated;

alter function public.papel_atual() set schema private;
alter function public.eh_defesa_civil() set schema private;
alter function public.eh_coordenador_do_local(uuid) set schema private;
alter function public.local_da_necessidade(uuid) set schema private;
alter function public.registrar_auditoria(text, text, uuid, jsonb) set schema private;

-- As funções acima e as RPCs citam os helpers como `public.<nome>(`. Reescreve cada
-- definição trocando a referência; ACLs, SECURITY DEFINER e search_path são mantidos
-- por CREATE OR REPLACE.
do $$
declare
  r record;
  def text;
  padrao constant text :=
    'public\.(papel_atual|eh_defesa_civil|eh_coordenador_do_local|local_da_necessidade|registrar_auditoria)\(';
begin
  for r in
    select p.oid
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname in ('public', 'private')
       and p.prokind = 'f'
       and pg_get_functiondef(p.oid) ~ padrao
  loop
    def := regexp_replace(pg_get_functiondef(r.oid), padrao, 'private.\1(', 'g');
    execute def;
  end loop;
end;
$$;

-- Helpers de RLS precisam ser executáveis por quem consulta; auditoria não.
grant execute on function
  private.papel_atual(),
  private.eh_defesa_civil(),
  private.eh_coordenador_do_local(uuid),
  private.local_da_necessidade(uuid)
  to anon, authenticated;
revoke execute on function private.registrar_auditoria(text, text, uuid, jsonb)
  from public, anon, authenticated;
