-- Executado em banco descartável, após duas aplicações do seed.
do $$
declare
  visiveis text[];
begin
  if (select count(*) from public.locais) <> 12
     or (select count(*) from public.necessidades) <> 22
     or (select count(*) from public.tarefas) <> 6 then
    raise exception 'Seed incompleto ou duplicado';
  end if;
  if exists (select 1 from public.locais where origem <> 'simulado' or nome not like '%(simulado)' or selo = 'defesa_civil')
     or exists (select 1 from public.necessidades where origem <> 'simulado')
     or exists (select 1 from public.tarefas where origem <> 'simulado') then
    raise exception 'Origem ou selo incompatível com demonstração';
  end if;
  execute 'set local role anon';
  select array_agg(right(necessidade_id::text, 2) order by necessidade_id) into visiveis
    from public.necessidades_ativas();
  if visiveis is distinct from array['01','02','03','04','05','07','09','10','12','14','15','17','18','19','20','21'] then
    raise exception 'Lista pública inesperada: %', visiveis;
  end if;
  if not exists (select 1 from public.necessidades_ativas() where right(necessidade_id::text,2) = '02' and saldo = 15)
     or not exists (select 1 from public.necessidades_ativas() where right(necessidade_id::text,2) = '04' and urgente) then
    raise exception 'Saldo perto da meta ou urgência por vencimento incorretos';
  end if;
end;
$$;
