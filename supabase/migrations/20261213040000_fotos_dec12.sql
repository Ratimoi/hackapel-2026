-- DEC-12 (política de fotos), parte do banco:
--   * foto de alojamento não é pública: bucket privado `fotos-privadas`, leitura só para a
--     Defesa Civil, coordenadores do local e quem enviou (URL assinada no app);
--   * a Defesa Civil remove qualquer foto (RPC `remover_foto_local`, com motivo e auditoria);
--   * remover o local também apaga a foto.
-- O Postgres não apaga o arquivo do Storage (o Supabase bloqueia DELETE direto em
-- storage.objects), então o banco registra a fila `private.fotos_a_apagar` e o app, com a
-- sessão da Defesa Civil, apaga pela API do Storage e confirma em `fotos_apagadas`.
-- Contrato para o app: foto de alojamento e fotos de confirmação (DEC-11) vão para
-- `fotos-privadas`; ponto de coleta e área em recuperação seguem em `locais-fotos`.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos-privadas', 'fotos-privadas', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Envio: mesma regra do bucket público (própria pasta, perfil que cria locais).
create policy fotos_privadas_envio on storage.objects for insert to authenticated
  with check (
    bucket_id = 'fotos-privadas'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and private.papel_atual() in ('informante', 'coordenador', 'defesa_civil')
  );

-- Leitura: Defesa Civil, quem enviou, ou coordenador do local cuja foto é este arquivo.
create policy fotos_privadas_leitura on storage.objects for select to authenticated
  using (
    bucket_id = 'fotos-privadas'
    and (
      private.eh_defesa_civil()
      or (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (
        select 1 from public.locais l
         where l.foto_path = name and private.eh_coordenador_do_local(l.id)
      )
    )
  );

-- Remoção: só a Defesa Civil apaga arquivos, nos dois buckets.
create policy fotos_remocao_defesa on storage.objects for delete to authenticated
  using (
    bucket_id in ('locais-fotos', 'fotos-privadas')
    and private.eh_defesa_civil()
  );

-- ------------------------------------------------------- fila de remoção
create table private.fotos_a_apagar (
  id bigint generated always as identity primary key,
  bucket text not null,
  caminho text not null,
  local_id uuid,
  criado_em timestamptz not null default now(),
  apagada_em timestamptz
);
revoke all on private.fotos_a_apagar from public, anon, authenticated;
create index fotos_a_apagar_pendentes_idx on private.fotos_a_apagar (criado_em)
  where apagada_em is null;

-- Tirar a foto do local (RPC da Defesa Civil ou remoção do local) enfileira o arquivo.
create function private.fila_foto_removida()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'removido' and old.status is distinct from 'removido' then
    new.foto_path := null;
  end if;
  if old.foto_path is not null and new.foto_path is null then
    insert into private.fotos_a_apagar (bucket, caminho, local_id)
    values (case when old.tipo = 'alojamento' then 'fotos-privadas' else 'locais-fotos' end,
            old.foto_path, old.id);
  end if;
  return new;
end;
$$;
create trigger locais_fila_foto
  before update on public.locais
  for each row execute function private.fila_foto_removida();

-- ------------------------------------------------------------------ RPCs
create function public.remover_foto_local(p_local uuid, p_motivo text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tinha boolean;
begin
  if not private.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil remove fotos.';
  end if;
  if char_length(btrim(coalesce(p_motivo, ''))) < 10 then
    raise exception 'Informe o motivo da remoção (mínimo de 10 caracteres).';
  end if;
  select l.foto_path is not null into v_tinha from public.locais l where l.id = p_local for update;
  if v_tinha is null then
    raise exception 'Local não encontrado.';
  end if;
  if not v_tinha then
    raise exception 'Este local não tem foto.';
  end if;
  update public.locais set foto_path = null where id = p_local;
  perform private.registrar_auditoria(
    'remover_foto', 'locais', p_local, jsonb_build_object('motivo', btrim(p_motivo))
  );
end;
$$;

create function public.fotos_a_apagar()
returns table (r_bucket text, r_caminho text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil vê a fila de fotos.';
  end if;
  return query
    select f.bucket, f.caminho from private.fotos_a_apagar f
     where f.apagada_em is null order by f.criado_em;
end;
$$;

create function public.fotos_apagadas(p_caminhos text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.eh_defesa_civil() then
    raise exception 'Só a Defesa Civil confirma a remoção de fotos.';
  end if;
  update private.fotos_a_apagar f set apagada_em = now()
   where f.caminho = any (p_caminhos) and f.apagada_em is null;
end;
$$;

revoke execute on function
  public.remover_foto_local(uuid, text),
  public.fotos_a_apagar(),
  public.fotos_apagadas(text[])
  from public, anon;
grant execute on function
  public.remover_foto_local(uuid, text),
  public.fotos_a_apagar(),
  public.fotos_apagadas(text[])
  to authenticated;
