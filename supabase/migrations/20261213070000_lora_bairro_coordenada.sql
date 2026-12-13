-- LoRa: "NOVO;ALOJ;R GOMES CARNEIRO 1200 NAVEGANTES;83P" criava o local com "Bairro não
-- informado" e sem lat/lng (não aparecia no mapa).
--   1. bairro_de: se nenhum trecho serve, usa o texto depois do último número
--      ("... 1200 NAVEGANTES" -> "Navegantes"). Sem texto depois, continua neutro.
--   2. lora_novo: sem coordenadas na mensagem, usa o centro dos locais já conhecidos do mesmo
--      bairro. Se não houver nenhum, fica sem coordenada, como antes.

create or replace function private.bairro_de(p text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  seg text;
  achado text;
  cauda text;
begin
  for seg in
    select btrim(x) from regexp_split_to_table(coalesce(p, ''), '[,;–—-]') as x
  loop
    continue when seg = '' or seg ~ '[0-9]';
    continue when lower(seg) in ('pelotas', 'rs', 'rio grande do sul', 'brasil');
    continue when lower(seg) ~ '^(r\.|rua|av\.?|avenida|travessa|tv\.|estrada|rodovia|br|praça|pça|beco|alameda|largo|vila|loteamento|condomínio)(\s|$)';
    achado := regexp_replace(seg, '^(bairro|b\.)\s+', '', 'i');
  end loop;

  if achado is null then
    for seg in
      select btrim(x) from regexp_split_to_table(coalesce(p, ''), '[,;–—-]') as x
    loop
      continue when seg !~ '[0-9]';
      cauda := btrim(regexp_replace(seg, '^.*[0-9]+[a-zA-Z]?\s*', ''));
      continue when cauda = '' or cauda ~ '[0-9]';
      continue when lower(cauda) in ('pelotas', 'rs', 'rio grande do sul', 'brasil');
      continue when lower(cauda) ~ '^(r\.|rua|av\.?|avenida|travessa|tv\.|estrada|rodovia|br|praça|pça|beco|alameda|largo|vila|loteamento|condomínio)(\s|$)';
      achado := initcap(regexp_replace(cauda, '^(bairro|b\.)\s+', '', 'i'));
    end loop;
  end if;
  return coalesce(achado, 'Bairro não informado');
end;
$$;

create or replace function public.lora_novo(p_tipo text, p_nome text, p_endereco text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_codigo text;
  v_id uuid;
  v_bairro text;
  v_lat double precision;
  v_lng double precision;
begin
  if not private.eh_defesa_civil() then
    raise exception 'Somente o gateway da Defesa Civil recebe mensagens LoRa.';
  end if;
  if p_tipo is null or p_tipo not in ('ponto_coleta', 'area_recuperacao', 'alojamento') then
    raise exception 'Tipo de local inválido.';
  end if;
  if char_length(btrim(coalesce(p_nome, ''))) not between 3 and 120 then
    raise exception 'O nome do local precisa ter entre 3 e 120 caracteres.';
  end if;
  if nullif(btrim(coalesce(p_endereco, '')), '') is null or char_length(p_endereco) > 240 then
    raise exception 'Informe o endereço (até 240 caracteres).';
  end if;

  -- Sem coordenada na mensagem: centro dos locais já conhecidos do mesmo bairro.
  v_bairro := private.bairro_de(p_endereco);
  if v_bairro <> 'Bairro não informado' then
    select avg(l.lat_exata), avg(l.lng_exata) into v_lat, v_lng
      from public.locais l
     where l.status <> 'removido'
       and l.lat_exata is not null and l.lng_exata is not null
       and lower(private.bairro_de(l.endereco_completo)) = lower(v_bairro);
  end if;

  v_codigo := 'L' || nextval('public.lora_seq');
  insert into public.locais
    (tipo, nome, endereco, lat, lng, autor_nome, criado_por, origem, codigo_lora)
  values
    (p_tipo, btrim(p_nome), btrim(p_endereco), v_lat, v_lng, 'Rádio LoRa (simulado)',
     (select auth.uid()), 'simulado', v_codigo)
  returning id into v_id;
  perform private.registrar_auditoria('lora_novo', 'locais', v_id);
  return v_codigo;
end;
$$;

revoke execute on function public.lora_novo(text, text, text) from public, anon;
grant execute on function public.lora_novo(text, text, text) to authenticated;
