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
  select count(*) into n from public.necessidades where local_id = loc;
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
  select count(*) into n from public.necessidades where local_id = loc;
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

-- Correções B1 e B2 (agent-notes/revisao-nucleo-p0.md).
insert into auth.users (id, email, aud, role) values
  ('00000000-0000-0000-0000-0000000000d2', 'dc2@teste.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000a2', 'inf2@teste.local', 'authenticated', 'authenticated');

do $$
declare
  dc  constant uuid := '00000000-0000-0000-0000-0000000000d2';
  inf constant uuid := '00000000-0000-0000-0000-0000000000a2';
  loc uuid; loc_dc uuid; nec uuid;
begin
  update public.profiles set papel = 'defesa_civil' where id = dc;
  update public.profiles set papel = 'informante' where id = inf;

  -- informante cria local e necessidade
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  loc := public.criar_local('ponto_coleta', 'Local B1', 'Rua D, 4', null, null, inf || '/f.jpg');
  nec := public.criar_necessidade(loc, 'Cobertor', 'geral', 10, now() + interval '1 day');

  -- o coordenador pausa e reativa o que ele mesmo pausou (permitido)
  perform public.alterar_status_local(loc, 'pausado');
  perform public.alterar_status_local(loc, 'ativo');
  perform public.alterar_status_necessidade(nec, 'pausada');
  perform public.alterar_status_necessidade(nec, 'ativa');

  -- B1: a Defesa Civil pausa; o coordenador não consegue reativar
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.alterar_status_local(loc, 'pausado');
  perform public.alterar_status_necessidade(nec, 'pausada');

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.alterar_status_local(loc, 'ativo');
    raise exception 'FALHA: B1 coordenador reativou local pausado pela Defesa Civil';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  begin
    perform public.alterar_status_necessidade(nec, 'ativa');
    raise exception 'FALHA: B1 coordenador reativou necessidade pausada pela Defesa Civil';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  begin
    perform public.editar_necessidade(nec, null, 20, now() + interval '2 days');
    raise exception 'FALHA: B1 coordenador editou necessidade travada pela Defesa Civil';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  -- a Defesa Civil reativa, e o coordenador volta a ter controle
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.alterar_status_local(loc, 'ativo');
  perform public.alterar_status_necessidade(nec, 'ativa');
  if (select status from public.locais where id = loc) <> 'ativo' then
    raise exception 'FALHA: B1 Defesa Civil não conseguiu reativar o local';
  end if;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.alterar_status_local(loc, 'pausado');

  -- B1: remoção pela Defesa Civil também não é revertida pelo coordenador
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.alterar_status_local(loc, 'removido');
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.alterar_status_local(loc, 'ativo');
    raise exception 'FALHA: B1 coordenador reativou local removido pela Defesa Civil';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  if not (select bloqueado_de_criar from public.profiles where id = inf) then
    raise exception 'FALHA: RF-07 informante com local removido não foi bloqueado';
  end if;

  -- B2: a Defesa Civil remove um local que ela mesma criou e continua podendo criar
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  loc_dc := public.criar_local('ponto_coleta', 'Local da DC', 'Rua E, 5', null, null, dc || '/f.jpg');
  perform public.alterar_status_local(loc_dc, 'removido');
  if (select bloqueado_de_criar from public.profiles where id = dc) then
    raise exception 'FALHA: B2 Defesa Civil foi bloqueada ao remover o próprio local';
  end if;
  perform public.criar_local('ponto_coleta', 'Outro da DC', 'Rua F, 6', null, null, dc || '/g.jpg');

  -- B2: só a Defesa Civil desbloqueia, e o informante volta a criar
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.desbloquear_criacao(inf);
    raise exception 'FALHA: B2 informante se desbloqueou';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.desbloquear_criacao(inf);

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.criar_local('ponto_coleta', 'Depois do desbloqueio', 'Rua G, 7', null, null, inf || '/h.jpg');

  -- anônimo não chama a função de desbloqueio
  execute 'reset role';
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  begin
    perform public.desbloquear_criacao(inf);
    raise exception 'FALHA: B2 anônimo chamou desbloquear_criacao';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  execute 'reset role';
end;
$$;

select 'testes P0 ok' as resultado;
rollback;
