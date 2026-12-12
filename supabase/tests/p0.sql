-- Testes do núcleo P0 (RF-01 a RF-08). Roda numa transação que termina em ROLLBACK,
-- então não deixa dados no banco:
--   npx supabase db query --remote=<ref> --file supabase/tests/p0.sql
-- Qualquer falha aborta com "FALHA: ...".
begin;

insert into auth.users (id, email, aud, role) values
  ('00000000-0000-0000-0000-0000000000d1', 'dc@teste.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000a1', 'inf@teste.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000c1', 'cid@teste.local', 'authenticated', 'authenticated');

do $$
declare
  dc  constant uuid := '00000000-0000-0000-0000-0000000000d1';
  inf constant uuid := '00000000-0000-0000-0000-0000000000a1';
  cid constant uuid := '00000000-0000-0000-0000-0000000000c1';
  loc uuid; nec uuid; nmed uuid; r1 uuid; r2 uuid; c1 text; c2 text;
  n integer; ent integer;
begin
  update public.profiles set papel = 'defesa_civil' where id = dc;
  update public.profiles set papel = 'informante' where id = inf;

  ---------------------------------------------------------------- RF-01
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  begin
    perform public.criar_local('ponto_coleta', 'Ginásio Teste', 'Rua A, 1', null, null, null);
    raise exception 'FALHA: RF-01 aceitou local sem foto';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  loc := public.criar_local('ponto_coleta', 'Ginásio Teste', 'Rua A, 1', null, null, inf || '/foto.jpg');
  if (select selo from public.locais where id = loc) <> 'informado' then
    raise exception 'FALHA: RF-01 selo inicial deveria ser informado';
  end if;

  ---------------------------------------------------------------- RF-02
  begin
    perform public.criar_necessidade(loc, 'Água', 'geral', 0, now() + interval '1 day');
    raise exception 'FALHA: RF-02 aceitou meta 0';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  begin
    perform public.criar_necessidade(loc, 'Água', 'geral', 10, now() - interval '1 day');
    raise exception 'FALHA: RF-02 aceitou validade passada';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  nec  := public.criar_necessidade(loc, 'Água', 'geral', 10, now() + interval '1 day');
  nmed := public.criar_necessidade(loc, 'Insulina', 'medicamento', 5, now() + interval '1 day');

  -- um cidadão não cria local
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', cid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.criar_local('ponto_coleta', 'Local X', 'Rua B', null, null, cid || '/f.jpg');
    raise exception 'FALHA: RF-01 cidadão criou local';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  ---------------------------------------------------------------- RF-08
  select count(*) into n from public.necessidades where categoria = 'medicamento';
  if n <> 0 then raise exception 'FALHA: RF-08 cidadão enxerga medicamento'; end if;
  select count(*) into n from public.necessidades where id = nmed;
  if n <> 0 then raise exception 'FALHA: RF-08 detalhe de medicamento visível'; end if;

  execute 'reset role';
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  select count(*) into n from public.necessidades where categoria = 'medicamento';
  if n <> 0 then raise exception 'FALHA: RF-08 anônimo enxerga medicamento'; end if;
  select count(*) into n from public.necessidades;
  if n <> 1 then raise exception 'FALHA: RF-03 anônimo deveria ver 1 necessidade, viu %', n; end if;
  begin
    perform public.reservar(nec, 1);
    raise exception 'FALHA: anônimo reservou';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  begin
    insert into public.necessidades (local_id, item, meta, validade)
    values (loc, 'Hack', 1, now() + interval '1 day');
    raise exception 'FALHA: INSERT direto permitido';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.necessidades where categoria = 'medicamento';
  if n <> 1 then raise exception 'FALHA: RF-08 Defesa Civil deveria ver o medicamento'; end if;

  ---------------------------------------------------------------- RF-04
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', cid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  select reserva_id, codigo_reserva into r1, c1 from public.reservar(nec, 6);
  if c1 !~ '^[0-9]{6}$' then raise exception 'FALHA: RF-04 código fora do formato'; end if;
  begin
    perform public.reservar(nec, 5);
    raise exception 'FALHA: RF-04 reservou além do saldo';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  begin
    perform public.reservar(nmed, 1);
    raise exception 'FALHA: RF-08 reservou medicamento';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  select reserva_id, codigo_reserva into r2, c2 from public.reservar(nec, 4);
  if c1 = c2 then raise exception 'FALHA: RF-04 códigos repetidos'; end if;

  ---------------------------------------------------------------- RF-05
  begin
    perform public.confirmar_entrega(c1);
    raise exception 'FALHA: RF-05 doador confirmou entrega';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform * from public.confirmar_entrega(c1);
  select entregue into ent from public.necessidades where id = nec;
  if ent <> 6 then raise exception 'FALHA: RF-05 entregue deveria ser 6, é %', ent; end if;
  begin
    perform public.confirmar_entrega(c1);
    raise exception 'FALHA: RF-05 reutilizou o código';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  select entregue into ent from public.necessidades where id = nec;
  if ent <> 6 then raise exception 'FALHA: RF-05 reuso alterou a meta'; end if;

  ---------------------------------------------------------------- RF-06
  perform * from public.confirmar_entrega(c2);
  execute 'reset role';
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  select count(*) into n from public.necessidades;
  if n <> 0 then raise exception 'FALHA: RF-06 necessidade atendida continua pública'; end if;
  execute 'reset role';
  if exists (select 1 from public.necessidades where reservado + entregue > meta or reservado < 0) then
    raise exception 'FALHA: RF-06 saldo negativo';
  end if;

  ---------------------------------------------------------------- RF-07
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.alterar_status_local(loc, 'removido');
  select count(*) into n from public.auditoria where ator = dc;
  if n < 1 then raise exception 'FALHA: RF-07 ação da Defesa Civil sem auditoria'; end if;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.criar_local('ponto_coleta', 'Outro Local', 'Rua C', null, null, inf || '/f.jpg');
    raise exception 'FALHA: RF-07 informante com local removido ainda cria';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  execute 'reset role';
end;
$$;

select 'testes P0 ok' as resultado;
rollback;
