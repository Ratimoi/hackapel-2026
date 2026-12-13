-- DEC-11 / RF-11: selo "Confirmado pela comunidade".
-- Um local sobe de `informado` para `comunidade` com UMA confirmação que cumpra tudo:
--   * quem confirma: informante ou coordenador, não bloqueado, diferente de quem criou;
--   * no local: a posição enviada fica a no máximo 300 m da posição exata do local;
--   * foto tirada na hora, enviada para `fotos-privadas` na pasta de quem confirma;
--   * registro: quem, quando, distância e foto vão para a auditoria (só a Defesa Civil lê).
-- Nunca rebaixa nem toca em `defesa_civil`. Repetir não muda nada. Dado simulado também
-- pode ser confirmado (demonstração) e continua rotulado como simulado.

create function public.confirmar_local_comunidade(
  p_local uuid,
  p_lat double precision,
  p_lng double precision,
  p_foto_path text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_perfil public.profiles;
  v_local public.locais;
  v_dist double precision;
begin
  select * into v_perfil from public.profiles p where p.id = v_uid;
  if v_uid is null or v_perfil.id is null then
    raise exception 'Entre na sua conta para confirmar um local.';
  end if;
  if v_perfil.papel not in ('informante', 'coordenador') then
    raise exception 'Só informantes e coordenadores confirmam locais.';
  end if;
  if v_perfil.bloqueado_de_criar then
    raise exception 'Sua permissão foi suspensa.';
  end if;

  select * into v_local from public.locais l where l.id = p_local for update;
  if v_local.id is null or v_local.status <> 'ativo' then
    raise exception 'Local não encontrado.';
  end if;
  if v_local.criado_por = v_uid then
    raise exception 'Você não pode confirmar um local que você mesmo criou.';
  end if;
  -- Já confirmado (por você ou por outra pessoa), ou com selo maior: nada muda.
  if v_local.selo <> 'informado' then
    return v_local.selo;
  end if;

  if p_lat is null or p_lng is null
     or p_lat not between -90 and 90 or p_lng not between -180 and 180 then
    raise exception 'Precisamos da sua localização para confirmar que você está no local.';
  end if;
  if v_local.lat_exata is null or v_local.lng_exata is null then
    raise exception 'Este local não tem coordenadas; peça à Defesa Civil para confirmá-lo.';
  end if;
  v_dist := 2 * 6371000 * asin(sqrt(least(1.0,
              power(sin(radians(v_local.lat_exata - p_lat) / 2), 2)
              + cos(radians(p_lat)) * cos(radians(v_local.lat_exata))
                * power(sin(radians(v_local.lng_exata - p_lng) / 2), 2))));
  if v_dist > 300 then
    raise exception 'Você precisa estar a até 300 m do local para confirmá-lo.';
  end if;

  if p_foto_path is null or btrim(p_foto_path) = '' then
    raise exception 'A foto da confirmação é obrigatória.';
  end if;
  if p_foto_path !~ ('^' || v_uid::text || '/[A-Za-z0-9._-]{1,120}$') then
    raise exception 'Foto inválida.';
  end if;

  update public.locais set selo = 'comunidade' where id = p_local;
  perform private.registrar_auditoria(
    'confirmar_comunidade', 'locais', p_local,
    jsonb_build_object('distancia_m', round(v_dist::numeric), 'foto', p_foto_path)
  );
  return 'comunidade';
end;
$$;

revoke execute on function public.confirmar_local_comunidade(uuid, double precision, double precision, text)
  from public, anon;
grant execute on function public.confirmar_local_comunidade(uuid, double precision, double precision, text)
  to authenticated;
