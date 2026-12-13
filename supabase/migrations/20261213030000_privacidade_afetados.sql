-- DEC-14 / RF-18: o endereço de quem foi afetado nunca é público.
--   ponto de coleta      endereço completo, pino exato (público)
--   área em recuperação  rua e bairro, sem número; pino arredondado (~100 m)
--   alojamento           só o bairro; pino arredondado (~1 km, "área do bairro")
-- As colunas `endereco`, `lat` e `lng` passam a guardar o valor PÚBLICO (o app continua
-- lendo as mesmas colunas). O valor real fica em colunas sem GRANT para anon/authenticated
-- e só sai por `local_completo` (Defesa Civil, coordenador do local e quem o criou).
-- Um gatilho mantém as duas versões, então criar_local, lora_novo e o seed não mudam.

alter table public.locais
  add column endereco_completo text,
  add column lat_exata double precision,
  add column lng_exata double precision;

-- ----------------------------------------------------------- reduções
-- Tira o número da casa: segmentos só de número ("120", "nº 120") e número no fim do
-- primeiro segmento ("Rua A 120"). "Rua 15 de Novembro" fica como está.
create function private.sem_numero(p text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  seg text;
  partes text[] := '{}';
begin
  for seg in select btrim(x) from regexp_split_to_table(coalesce(p, ''), ',') as x loop
    continue when seg = '' or seg ~* '^(n[º°o]\.?\s*)?[0-9]+[a-z]?$' or seg ~* '^s/n$';
    seg := btrim(regexp_replace(seg, '\s+(n[º°o]\.?\s*)?[0-9]+[a-zA-Z]?$', ''));
    partes := partes || seg;
  end loop;
  return nullif(array_to_string(partes, ', '), '');
end;
$$;

-- Só o bairro: ignora segmentos com número, cidade/UF e nomes de via. Sem bairro
-- reconhecível devolve texto neutro, nunca a rua.
create function private.bairro_de(p text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  seg text;
  achado text;
begin
  for seg in
    select btrim(x) from regexp_split_to_table(coalesce(p, ''), '[,;–—-]') as x
  loop
    continue when seg = '' or seg ~ '[0-9]';
    continue when lower(seg) in ('pelotas', 'rs', 'rio grande do sul', 'brasil');
    continue when lower(seg) ~ '^(r\.|rua|av\.?|avenida|travessa|tv\.|estrada|rodovia|br|praça|pça|beco|alameda|largo|vila|loteamento|condomínio)(\s|$)';
    achado := regexp_replace(seg, '^(bairro|b\.)\s+', '', 'i');
  end loop;
  return coalesce(achado, 'Bairro não informado');
end;
$$;

-- --------------------------------------------------------------- gatilho
create function private.proteger_endereco()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.endereco_completo := new.endereco;
    new.lat_exata := new.lat;
    new.lng_exata := new.lng;
  else
    -- O que chega diferente do valor público antigo é entrada nova.
    if new.endereco is distinct from old.endereco then new.endereco_completo := new.endereco; end if;
    if new.lat is distinct from old.lat then new.lat_exata := new.lat; end if;
    if new.lng is distinct from old.lng then new.lng_exata := new.lng; end if;
  end if;

  if new.tipo = 'ponto_coleta' then
    new.endereco := new.endereco_completo;
    new.lat := new.lat_exata;
    new.lng := new.lng_exata;
  elsif new.tipo = 'area_recuperacao' then
    new.endereco := private.sem_numero(new.endereco_completo);
    new.lat := round(new.lat_exata::numeric, 3)::double precision;
    new.lng := round(new.lng_exata::numeric, 3)::double precision;
  else
    new.endereco := case when new.endereco_completo is null then null
                         else private.bairro_de(new.endereco_completo) end;
    new.lat := round(new.lat_exata::numeric, 2)::double precision;
    new.lng := round(new.lng_exata::numeric, 2)::double precision;
  end if;
  return new;
end;
$$;

create trigger locais_proteger_endereco
  before insert or update on public.locais
  for each row execute function private.proteger_endereco();

-- Locais que já existem: o valor atual vira o exato e o gatilho reduz o público.
update public.locais
   set endereco_completo = endereco, lat_exata = lat, lng_exata = lng;

-- ------------------------------------------------------------ privilégios
-- As colunas novas não entram no GRANT de anon/authenticated (ver 20261212235000).
-- Coluna futura de `locais` precisa de GRANT explícito para ficar pública.

-- ----------------------------------------------------- leitura privilegiada
create function public.local_completo(p_local uuid)
returns table (r_endereco text, r_lat double precision, r_lng double precision)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (
    private.eh_defesa_civil()
    or private.eh_coordenador_do_local(p_local)
    or exists (
      select 1 from public.locais l
       where l.id = p_local and l.criado_por = (select auth.uid())
    )
  ) then
    raise exception 'Só a Defesa Civil e os coordenadores do local veem o endereço completo.';
  end if;
  return query
    select l.endereco_completo, l.lat_exata, l.lng_exata
      from public.locais l where l.id = p_local;
end;
$$;
revoke execute on function public.local_completo(uuid) from public, anon;
grant execute on function public.local_completo(uuid) to authenticated;

-- --------------------------------- orientação: ponto de coleta mais próximo
-- Para quem precisa de ajuda: a localização vem do aparelho, só entra na conta da
-- distância e não é gravada. Devolve apenas pontos de coleta, que têm endereço público.
create function public.ponto_coleta_mais_proximo(
  p_lat double precision,
  p_lng double precision
)
returns table (
  r_local uuid,
  r_nome text,
  r_endereco text,
  r_lat double precision,
  r_lng double precision,
  r_distancia_km double precision
)
language sql
stable
security invoker
set search_path = ''
as $$
  select l.id, l.nome, l.endereco, l.lat, l.lng,
         2 * 6371 * asin(sqrt(least(1.0,
           power(sin(radians(l.lat - p_lat) / 2), 2)
           + cos(radians(p_lat)) * cos(radians(l.lat))
             * power(sin(radians(l.lng - p_lng) / 2), 2))))
    from public.locais l
   where l.tipo = 'ponto_coleta'
     and l.status = 'ativo'
     and l.lat is not null and l.lng is not null
     and p_lat between -90 and 90 and p_lng between -180 and 180
   order by 6 asc
   limit 3;
$$;
revoke execute on function public.ponto_coleta_mais_proximo(double precision, double precision)
  from public;
grant execute on function public.ponto_coleta_mais_proximo(double precision, double precision)
  to anon, authenticated;
