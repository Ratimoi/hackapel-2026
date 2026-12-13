-- Testes do núcleo P0. Roda numa transação que termina em ROLLBACK,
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
  begin
    perform criado_por from public.locais limit 1;
    raise exception 'FALHA: anônimo leu locais.criado_por';
  exception when insufficient_privilege then
    null; -- esperado: a coluna não é pública
  end;
  select count(*) into n from public.locais where nome is not null;
  if n < 1 then raise exception 'FALHA: anônimo deixou de ver os locais públicos'; end if;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.necessidades where categoria = 'medicamento' and id = nmed;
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

-- Pontos importantes da revisão (agent-notes/revisao-nucleo-p0.md): reservas com prazo e
-- limite, nome sem e-mail, selo em dado simulado e validação de foto_path.
insert into auth.users (id, email, aud, role, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000d3', 'dc3@teste.local', 'authenticated', 'authenticated', null),
  ('00000000-0000-0000-0000-0000000000a3', 'maria.silva1980@teste.local', 'authenticated', 'authenticated', '{"nome": "Maria Souza"}'),
  ('00000000-0000-0000-0000-0000000000a4', 'joao.pedro77@teste.local', 'authenticated', 'authenticated', null),
  ('00000000-0000-0000-0000-0000000000c3', 'cid3@teste.local', 'authenticated', 'authenticated', null),
  ('00000000-0000-0000-0000-0000000000c4', 'cid4@teste.local', 'authenticated', 'authenticated', null);

do $$
declare
  dc  constant uuid := '00000000-0000-0000-0000-0000000000d3';
  mar constant uuid := '00000000-0000-0000-0000-0000000000a3';
  joa constant uuid := '00000000-0000-0000-0000-0000000000a4';
  c3  constant uuid := '00000000-0000-0000-0000-0000000000c3';
  c4  constant uuid := '00000000-0000-0000-0000-0000000000c4';
  loc uuid; loc2 uuid; nec uuid; r1 uuid; r2 uuid; r3 uuid;
  n integer; res integer; nome_perfil text; autor text;
begin
  update public.profiles set papel = 'defesa_civil' where id = dc;
  update public.profiles set papel = 'informante' where id in (mar, joa);

  ---------------------------------------------------------------- nome
  select nome into nome_perfil from public.profiles where id = mar;
  if nome_perfil is distinct from 'Maria Souza' then
    raise exception 'FALHA: nome do cadastro não foi gravado (%)', nome_perfil;
  end if;
  select nome into nome_perfil from public.profiles where id = joa;
  if nome_perfil is not null then
    raise exception 'FALHA: nome derivado do e-mail (%)', nome_perfil;
  end if;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', mar, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  ---------------------------------------------------------------- foto_path
  begin
    perform public.criar_local('ponto_coleta', 'Foto alheia', 'Rua H, 8', null, null, joa || '/f.jpg');
    raise exception 'FALHA: foto de outra pasta aceita';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  begin
    perform public.criar_local('ponto_coleta', 'Foto ruim', 'Rua H, 8', null, null, mar || '/../x.jpg');
    raise exception 'FALHA: foto com .. aceita';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  begin
    perform public.criar_local('ponto_coleta', 'Foto ruim', 'Rua H, 8', null, null, 'https://x.com/a.jpg');
    raise exception 'FALHA: foto externa aceita';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  loc := public.criar_local('ponto_coleta', 'Local de Maria', 'Rua I, 9', null, null, mar || '/' || gen_random_uuid() || '.jpg');
  select autor_nome into autor from public.locais where id = loc;
  if autor is distinct from 'Maria' then
    raise exception 'FALHA: autor público deveria ser Maria, é %', autor;
  end if;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', joa, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  loc2 := public.criar_local('ponto_coleta', 'Local sem nome', 'Rua J, 10', null, null, joa || '/a.png');
  select autor_nome into autor from public.locais where id = loc2;
  if autor is distinct from 'Informante' then
    raise exception 'FALHA: autor sem nome deveria ser Informante, é %', autor;
  end if;

  ---------------------------------------------------------------- selo simulado
  execute 'reset role';
  begin
    insert into public.locais (tipo, nome, endereco, selo, origem)
    values ('ponto_coleta', 'Falso oficial', 'Rua K', 'defesa_civil', 'simulado');
    raise exception 'FALHA: dado simulado aceito com selo da Defesa Civil';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  if exists (select 1 from public.locais where origem = 'simulado' and selo = 'defesa_civil') then
    raise exception 'FALHA: seed com selo oficial em dado simulado';
  end if;

  ---------------------------------------------------------------- reservas
  perform set_config('request.jwt.claims', json_build_object('sub', mar, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  nec := public.criar_necessidade(loc, 'Água 1,5 L', 'geral', 100, now() + interval '2 days');

  -- limite de 5 reservas abertas por usuário
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', c3, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  for n in 1..5 loop
    perform public.reservar(nec, 1);
  end loop;
  begin
    perform public.reservar(nec, 1);
    raise exception 'FALHA: sexta reserva aberta aceita';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  select r.id into r1 from public.reservas r where r.user_id = c3 and r.status = 'reservada' limit 1;

  -- um terceiro não cancela a reserva de outro
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', c4, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.cancelar_reserva(r1);
    raise exception 'FALHA: cidadão cancelou reserva alheia';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  -- o coordenador do local cancela (e a auditoria registra)
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', mar, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.cancelar_reserva(r1);
  execute 'reset role';
  if (select reservado from public.necessidades where id = nec) <> 4 then
    raise exception 'FALHA: cancelamento pela coordenação não devolveu o saldo';
  end if;
  if not exists (select 1 from public.auditoria where acao = 'cancelar_reserva_alheia' and entidade_id = r1) then
    raise exception 'FALHA: cancelamento alheio sem auditoria';
  end if;

  -- a Defesa Civil cancela
  select r.id into r2 from public.reservas r where r.user_id = c3 and r.status = 'reservada' limit 1;
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.cancelar_reserva(r2);

  -- expiração: reservas vencidas liberam o saldo na próxima reserva
  execute 'reset role';
  update public.reservas set expira_em = now() - interval '1 hour'
   where user_id = c3 and status = 'reservada';
  perform set_config('request.jwt.claims', json_build_object('sub', c4, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select reserva_id into r3 from public.reservar(nec, 100);   -- só cabe se as vencidas foram liberadas
  execute 'reset role';
  if exists (select 1 from public.reservas where user_id = c3 and status = 'reservada') then
    raise exception 'FALHA: reservas vencidas continuaram abertas';
  end if;
  if (select reservado from public.necessidades where id = nec) <> 100 then
    raise exception 'FALHA: reservado deveria ser 100 após liberar vencidas';
  end if;
  if exists (select 1 from public.necessidades where reservado + entregue > meta or reservado < 0) then
    raise exception 'FALHA: saldo inconsistente após expiração';
  end if;

  -- liberar_reservas_vencidas: libera sem precisar de nova reserva
  update public.reservas set expira_em = now() - interval '1 minute' where id = r3;
  perform set_config('request.jwt.claims', json_build_object('sub', c4, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select public.liberar_reservas_vencidas() into res;
  execute 'reset role';
  if res < 1 or (select reservado from public.necessidades where id = nec) <> 0 then
    raise exception 'FALHA: liberar_reservas_vencidas não liberou (res=%)', res;
  end if;
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  begin
    perform public.liberar_reservas_vencidas();
    raise exception 'FALHA: anônimo chamou liberar_reservas_vencidas';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  execute 'reset role';
end;
$$;

-- Lacunas do P0 (auditoria de 2026-12-12): bloqueio em criar_necessidade, lista ordenada,
-- necessidade expirada, origem real com fonte e privilégios padrão.
insert into auth.users (id, email, aud, role) values
  ('00000000-0000-0000-0000-0000000000e1', 'dc5@teste.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000e2', 'inf5@teste.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000e3', 'camila5@teste.local', 'authenticated', 'authenticated');

do $$
declare
  dc  constant uuid := '00000000-0000-0000-0000-0000000000e1';
  inf constant uuid := '00000000-0000-0000-0000-0000000000e2';
  camila constant uuid := '00000000-0000-0000-0000-0000000000e3';
  perto uuid; longe uuid; n_urg uuid; n_perto uuid; n_longe uuid; n_exp uuid; n_pausa uuid; n_vence uuid;
  ids uuid[];
  pedidos_testados uuid[];
  pedidos_visiveis uuid[];
  depois_da_mudanca boolean;
  papel_publico text;
begin
  update public.profiles set papel = 'defesa_civil' where id = dc;
  update public.profiles set papel = 'informante' where id = inf;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  perto := public.criar_local('ponto_coleta', 'Local Perto', null, -31.7600, -52.3400, inf || '/p.jpg');
  longe := public.criar_local('ponto_coleta', 'Local Longe', null, -31.9000, -52.5000, inf || '/l.jpg');

  -- mensagens claras em vez de erro de constraint
  begin
    perform public.criar_necessidade(perto, 'x', 'geral', 5, now() + interval '1 day');
    raise exception 'FALHA: item de 1 caractere aceito';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlerrm like '%constraint%' then raise exception 'FALHA: erro técnico vazou: %', sqlerrm; end if;
  end;
  begin
    perform public.criar_local('ponto_coleta', 'ab', 'Rua A', null, null, inf || '/p.jpg');
    raise exception 'FALHA: nome curto aceito';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    if sqlerrm like '%constraint%' then raise exception 'FALHA: erro técnico vazou: %', sqlerrm; end if;
  end;

  n_longe := public.criar_necessidade(longe, 'Cobertores', 'geral', 10, now() + interval '2 days');
  n_perto := public.criar_necessidade(perto, 'Água', 'geral', 10, now() + interval '2 days');
  n_urg   := public.criar_necessidade(longe, 'Leite', 'geral', 10, now() + interval '2 days', true);
  n_vence := public.criar_necessidade(longe, 'Fraldas', 'geral', 10, now() + interval '12 hours');
  n_exp   := public.criar_necessidade(perto, 'Arroz', 'geral', 10, now() + interval '2 days');
  n_pausa := public.criar_necessidade(perto, 'Feijão', 'geral', 10, now() + interval '2 days');

  ---------------------------------------------------------------- RF-03
  execute 'reset role';
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  select array_agg(t.necessidade_id order by t.ord) into ids
    from (select a.necessidade_id, row_number() over () as ord
            from public.necessidades_ativas(-31.7600, -52.3400) a
           where a.necessidade_id in (n_longe, n_perto, n_urg)) t;
  if ids <> array[n_urg, n_perto, n_longe] then
    raise exception 'FALHA: RF-03 ordem esperada urgente, perto, longe; veio %', ids;
  end if;
  select array_agg(a.necessidade_id) into ids
    from public.necessidades_ativas() a where a.necessidade_id in (n_longe, n_perto, n_urg);
  if ids[1] <> n_urg and ids[1] <> n_vence then raise exception 'FALHA: RF-03 urgente deveria vir primeiro sem localização'; end if;
  -- DEC-08: vence em até 24 h com saldo aberto vira urgente sem marcação manual
  if not (select a.urgente from public.necessidades_ativas() a where a.necessidade_id = n_vence) then
    raise exception 'FALHA: DEC-08 necessidade que vence em 12 h deveria ser urgente';
  end if;
  if (select a.urgente from public.necessidades_ativas() a where a.necessidade_id = n_perto) then
    raise exception 'FALHA: DEC-08 necessidade que vence em 2 dias não deveria ser urgente';
  end if;

  ---------------------------------------------------------------- RF-03, RF-06 e RF-09
  pedidos_testados := array(select unnest(array[n_perto, n_exp, n_pausa]) order by 1);
  pedidos_visiveis := pedidos_testados;
  foreach depois_da_mudanca in array array[false, true] loop
    if depois_da_mudanca then
      execute 'reset role';
      update public.necessidades set validade = now() - interval '1 minute' where id = n_exp;
      perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
      execute 'set local role authenticated';
      perform public.alterar_status_necessidade(n_pausa, 'pausada');
      perform public.definir_origem('necessidade', n_perto, 'simulado');
      pedidos_visiveis := array[n_perto];
    end if;

    -- Valdir consulta sem login. Camila consulta com uma conta comum de doadora.
    foreach papel_publico in array array['anon', 'authenticated'] loop
      execute 'reset role';
      perform set_config('request.jwt.claims', case when papel_publico = 'anon' then ''
        else json_build_object('sub', camila, 'role', 'authenticated')::text end, true);
      execute format('set local role %I', papel_publico);

      select array_agg(a.necessidade_id order by a.necessidade_id) into ids
        from public.necessidades_ativas() a where a.necessidade_id = any(pedidos_testados);
      if ids is distinct from pedidos_visiveis then
        raise exception 'FALHA: RF-06 lista incorreta para % (após pausa e vencimento: %)',
          papel_publico, depois_da_mudanca;
      end if;
      select array_agg(id order by id) into ids
        from public.necessidades where id = any(pedidos_testados);
      if ids is distinct from pedidos_visiveis then
        raise exception 'FALHA: RF-06 visibilidade dos pedidos incorreta para % (após pausa e vencimento: %)',
          papel_publico, depois_da_mudanca;
      end if;
      if depois_da_mudanca and (select a.origem from public.necessidades_ativas() a
                               where a.necessidade_id = n_perto) is distinct from 'simulado' then
        raise exception 'FALHA: RF-09 origem simulada ausente na lista para %', papel_publico;
      end if;
      if exists (select 1 from public.necessidades_ativas() a where a.saldo < 0) then
        raise exception 'FALHA: RF-06 saldo negativo na lista';
      end if;
    end loop;
  end loop;

  -- medicamento fica fora da lista, até para a Defesa Civil
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.criar_necessidade(perto, 'Insulina', 'medicamento', 3, now() + interval '1 day');
  if exists (select 1 from public.necessidades_ativas() a where a.item_nome = 'Insulina') then
    raise exception 'FALHA: RF-08 medicamento na lista pública';
  end if;

  ---------------------------------------------------------------- RF-09
  begin
    perform public.definir_origem('local', perto, 'real', null);
    raise exception 'FALHA: RF-09 origem real aceita sem fonte';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;
  perform public.definir_origem('local', perto, 'real', 'Defesa Civil de Pelotas, boletim 12/12');
  execute 'reset role';
  if (select verificado_em from public.locais where id = perto) is null then
    raise exception 'FALHA: RF-09 origem real sem data de verificação';
  end if;
  begin
    update public.locais set fonte = null where id = perto;
    raise exception 'FALHA: RF-09 constraint permitiu real sem fonte';
  exception when check_violation then null;
  end;
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.definir_origem('local', perto, 'simulado', null);
    raise exception 'FALHA: RF-09 informante classificou a origem';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  ---------------------------------------------------------------- RF-02 + RF-07
  execute 'reset role';
  update public.profiles set bloqueado_de_criar = true where id = inf;
  execute 'set local role authenticated';
  begin
    perform public.criar_necessidade(perto, 'Pão', 'geral', 5, now() + interval '1 day');
    raise exception 'FALHA: RF-02 bloqueado abriu necessidade';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  ---------------------------------------------------------------- privilégios padrão
  execute 'reset role';
  create table public.zz_futura (id int);
  if has_table_privilege('anon', 'public.zz_futura', 'insert')
     or has_table_privilege('authenticated', 'public.zz_futura', 'insert')
     or has_table_privilege('authenticated', 'public.zz_futura', 'update')
     or has_table_privilege('authenticated', 'public.zz_futura', 'delete') then
    raise exception 'FALHA: tabela nova nasceu com escrita para anon/authenticated';
  end if;
  drop table public.zz_futura;

  ---------------------------------------------------------------- RF-04/05 concorrência (guarda estrutural)
  -- Uma transação com ROLLBACK não prova corrida entre duas sessões. O que garante a
  -- atomicidade é o bloqueio de linha dentro das funções; este teste falha se alguém o
  -- remover. A corrida real é conferida à mão (ver docs/PROJETO.md).
  if exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.proname in ('reservar', 'confirmar_entrega', 'cancelar_reserva')
       and pg_get_functiondef(p.oid) !~* 'for update'
  ) then
    raise exception 'FALHA: RF-04/05 função de reserva sem select ... for update';
  end if;
end;
$$;

-- CPF do informante (DEC-04, docs/RFC-CPF.md).
insert into auth.users (id, email, aud, role) values
  ('00000000-0000-0000-0000-0000000000f1', 'dc6@teste.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000f2', 'cpf1@teste.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000f3', 'cpf2@teste.local', 'authenticated', 'authenticated');

do $$
declare
  dc constant uuid := '00000000-0000-0000-0000-0000000000f1';
  u1 constant uuid := '00000000-0000-0000-0000-0000000000f2';
  u2 constant uuid := '00000000-0000-0000-0000-0000000000f3';
  cpf_ok constant text := '529.982.247-25';
  v text; n integer; msg text; loc uuid;
begin
  update public.profiles set papel = 'defesa_civil' where id = dc;

  -- anônimo não cadastra
  execute 'reset role';
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  begin
    perform public.cadastrar_informante('Maria da Silva', cpf_ok, '53999990000', true);
    raise exception 'FALHA: anônimo cadastrou informante';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
  end;

  -- u1: validações
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.cadastrar_informante('Maria da Silva', '111.111.111-11', '53999990000', true);
    raise exception 'FALHA: CPF de dígitos repetidos aceito';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  begin
    perform public.cadastrar_informante('Maria da Silva', '529.982.247-26', '53999990000', true);
    raise exception 'FALHA: CPF com dígito verificador errado aceito';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  begin
    perform public.cadastrar_informante('Maria da Silva', cpf_ok, '53999990000', false);
    raise exception 'FALHA: cadastro sem consentimento aceito';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  perform public.cadastrar_informante('Maria da Silva', cpf_ok, '(53) 99999-0000', true);

  -- ninguém lê a tabela direto, nem o próprio dono
  begin
    perform 1 from private.informantes;
    raise exception 'FALHA: authenticated leu private.informantes';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  -- o dono vê só o CPF mascarado
  select r_cpf_mascarado into v from public.meu_cadastro();
  if v <> '***.982.247-**' then raise exception 'FALHA: máscara inesperada: %', v; end if;
  if exists (select 1 from public.meu_cadastro() m where m::text like '%52998224725%') then
    raise exception 'FALHA: meu_cadastro devolveu o CPF completo';
  end if;
  begin
    perform public.ver_cpf_informante(u1, 'quero ver o meu proprio cpf');
    raise exception 'FALHA: usuário comum leu CPF';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  -- R2: CPF duplicado não vaza o número na mensagem
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', u2, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.cadastrar_informante('Joao Pereira', '52998224725', '53988880000', true);
    raise exception 'FALHA: CPF duplicado aceito';
  exception when others then
    if sqlerrm like 'FALHA%' then raise; end if;
    msg := sqlerrm;
    if msg like '%52998224725%' or msg like '%duplicate%' then
      raise exception 'FALHA: R2 mensagem vazou dado técnico: %', msg;
    end if;
  end;

  -- R4: sem verificação não vira informante, nem pela Defesa Civil
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.definir_papel(u1, 'informante');
    raise exception 'FALHA: R4 promoveu informante sem verificação';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  if not exists (select 1 from public.listar_informantes_pendentes() p where p.r_user = u1) then
    raise exception 'FALHA: pendente não listado';
  end if;

  -- S2: motivo obrigatório; leitura auditada sem o CPF
  begin
    perform public.ver_cpf_informante(u1, 'curto');
    raise exception 'FALHA: leitura de CPF sem motivo aceita';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  v := public.ver_cpf_informante(u1, 'conferir documento enviado');
  if v <> '52998224725' then raise exception 'FALHA: CPF lido incorreto'; end if;
  if not exists (select 1 from public.auditoria where acao = 'ver_cpf' and entidade_id = u1) then
    raise exception 'FALHA: leitura de CPF sem auditoria';
  end if;
  if exists (select 1 from public.auditoria where detalhe::text like '%52998224725%') then
    raise exception 'FALHA: CPF gravado na auditoria';
  end if;

  perform public.verificar_informante(u1, true);
  if (select papel from public.profiles where id = u1) <> 'informante' then
    raise exception 'FALHA: verificação não promoveu o informante';
  end if;

  -- R5: depois de verificado, o cadastro não muda por autoatendimento
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', u1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.cadastrar_informante('Outra Pessoa', '11144477735', '53977770000', true);
    raise exception 'FALHA: R5 cadastro verificado foi alterado';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  -- R3: quem criou local não apaga os dados
  loc := public.criar_local('ponto_coleta', 'Local CPF', 'Rua Teste, 1', null, null, u1 || '/f.jpg');
  begin
    perform public.excluir_meus_dados();
    raise exception 'FALHA: R3 excluiu dados de quem criou local';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  -- S5: limite de 30 leituras por hora
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  for n in 1..28 loop
    perform public.ver_cpf_informante(u1, 'auditoria periodica de teste');
  end loop;   -- já houve 2 leituras acima? (1 com sucesso) -> total 29
  perform public.ver_cpf_informante(u1, 'auditoria periodica de teste');  -- 30ª
  begin
    perform public.ver_cpf_informante(u1, 'auditoria periodica de teste');
    raise exception 'FALHA: S5 31ª leitura aceita';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  -- recusa libera o CPF para outro cadastro e rebaixa o papel
  perform public.verificar_informante(u1, false);
  if (select papel from public.profiles where id = u1) <> 'cidadao' then
    raise exception 'FALHA: recusa não rebaixou o papel';
  end if;
  execute 'reset role';
  update public.profiles set nome = 'Joao Pereira' where id = u2;
  perform set_config('request.jwt.claims', json_build_object('sub', u2, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.cadastrar_informante('Joao Pereira', '52998224725', '53988880000', true);

  -- exclusão permitida a quem não criou locais
  perform public.excluir_meus_dados();
  execute 'reset role';
  if exists (select 1 from private.informantes where user_id = u2) then
    raise exception 'FALHA: dados não foram excluídos';
  end if;
  if exists (select 1 from public.profiles where id = u2 and nome is not null) then
    raise exception 'FALHA: profiles.nome não foi apagado';
  end if;
end;
$$;

-- Painel público (RF-12): anônimo lê totais, sem medicamento nem dados pessoais.
do $$
declare n integer; j text;
begin
  execute 'reset role';
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  select count(*) into n from public.painel_publico();
  if n = 0 then raise exception 'FALHA: painel público vazio para anônimo'; end if;
  select string_agg(p::text, ' ') into j from public.painel_publico() p;
  if j like '%Insulina%' or j like '%teste.local%' then
    raise exception 'FALHA: painel público vazou medicamento ou dado pessoal';
  end if;
  if exists (select 1 from public.painel_publico() p where p.r_entregue > p.r_meta) then
    raise exception 'FALHA: painel com entregue maior que meta';
  end if;
  execute 'reset role';
end;
$$;

-- Tarefas, entrada avulsa e sinais (RF-10, RF-16, RF-15; issues #37.4 e #38.3).
insert into auth.users (id, email, aud, role) values
  ('00000000-0000-0000-0000-0000000000b1', 'tv@teste.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000b2', 'v1@teste.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000b3', 'v2@teste.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000b4', 'v3@teste.local', 'authenticated', 'authenticated');

do $$
declare
  dc  constant uuid := '00000000-0000-0000-0000-0000000000d1';
  tv  constant uuid := '00000000-0000-0000-0000-0000000000b1';
  v1  constant uuid := '00000000-0000-0000-0000-0000000000b2';
  v2  constant uuid := '00000000-0000-0000-0000-0000000000b3';
  v3  constant uuid := '00000000-0000-0000-0000-0000000000b4';
  loc uuid; tar uuid; nec uuid; i1 uuid; i1b uuid; i2 uuid; i3 uuid; c2 text; a1 uuid; a2 uuid;
  n integer; ent integer;
begin
  update public.profiles set papel = 'informante' where id = tv;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', tv, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  loc := public.criar_local('ponto_coleta', 'Ginásio Tarefas', 'Rua T, 1', null, null, tv || '/foto.jpg');
  begin
    perform public.criar_tarefa(loc, 'Triagem', 5, now(), now() - interval '1 hour');
    raise exception 'FALHA: RF-10 aceitou tarefa que já terminou';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  begin
    perform public.criar_tarefa(loc, 'Triagem', 0, now(), now() + interval '2 hours');
    raise exception 'FALHA: RF-10 aceitou 0 vagas';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  tar := public.criar_tarefa(loc, 'Triagem de doações', 2, now(), now() + interval '2 hours');

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', v1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.criar_tarefa(loc, 'Intrusa', 1, now(), now() + interval '1 hour');
    raise exception 'FALHA: RF-10 cidadão criou tarefa';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  select inscricao_id into i1 from public.inscrever_tarefa(tar);
  select inscricao_id into i1b from public.inscrever_tarefa(tar);
  if i1 is distinct from i1b then raise exception 'FALHA: RF-10 inscrever duas vezes duplicou a inscrição'; end if;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', v2, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select inscricao_id, codigo_inscricao into i2, c2 from public.inscrever_tarefa(tar);

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', v3, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.inscrever_tarefa(tar);
    raise exception 'FALHA: RF-10 passou das vagas';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  if exists (select 1 from public.inscricoes_tarefa where user_id <> v3) then
    raise exception 'FALHA: RF-10 voluntário enxerga inscrição de outro';
  end if;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', v1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.cancelar_inscricao(i1);
  perform public.cancelar_inscricao(i1);  -- idempotente
  execute 'reset role';
  select inscritas into n from public.tarefas where id = tar;
  if n <> 1 then raise exception 'FALHA: RF-10 cancelar não liberou a vaga (inscritas=%)', n; end if;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', v3, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select inscricao_id into i3 from public.inscrever_tarefa(tar);

  -- anônimo vê a tarefa aberta
  execute 'reset role';
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  if not exists (select 1 from public.tarefas where id = tar) then
    raise exception 'FALHA: RF-10 anônimo não vê tarefa aberta';
  end if;
  if exists (select 1 from public.inscricoes_tarefa) then
    raise exception 'FALHA: RF-10 anônimo vê inscrições';
  end if;

  -- check-in só pelo coordenador, uma vez
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', v2, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.fazer_checkin(c2);
    raise exception 'FALHA: RF-10 voluntário fez check-in';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', tv, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.fazer_checkin(c2);
  begin
    perform public.fazer_checkin(c2);
    raise exception 'FALHA: RF-10 check-in repetido aceito';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  -- vagas: tarefa vencida some para o público e não aceita inscrição
  execute 'reset role';
  update public.tarefas set fim = now() - interval '1 minute', inicio = now() - interval '2 hours' where id = tar;
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  if exists (select 1 from public.tarefas where id = tar) then
    raise exception 'FALHA: RF-10 tarefa vencida ainda aparece';
  end if;

  -------------------------------------------------------------- RF-16
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', tv, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  nec := public.criar_necessidade(loc, 'Cobertor', 'geral', 10, now() + interval '1 day');
  a1 := public.registrar_entrada_avulsa(nec, 6, 'doação no balcão');
  a2 := public.registrar_entrada_avulsa(nec, 6, null);
  execute 'reset role';
  select entregue into ent from public.necessidades where id = nec;
  if ent <> 0 then raise exception 'FALHA: RF-16 entrada avulsa contou antes de confirmar'; end if;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', v1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.registrar_entrada_avulsa(nec, 1, null);
    raise exception 'FALHA: RF-16 cidadão registrou entrada avulsa';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', tv, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.confirmar_avulsas(array[a1, a2]);
    raise exception 'FALHA: RF-16 lote passou do saldo';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  execute 'reset role';
  select entregue into ent from public.necessidades where id = nec;
  if ent <> 0 then raise exception 'FALHA: RF-16 lote recusado deixou resíduo (entregue=%)', ent; end if;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', tv, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  if public.confirmar_avulsas(array[a1]) <> 1 then raise exception 'FALHA: RF-16 não confirmou a entrada'; end if;
  if public.confirmar_avulsas(array[a1]) <> 0 then raise exception 'FALHA: RF-16 confirmar de novo não é idempotente'; end if;
  execute 'reset role';
  select entregue into ent from public.necessidades where id = nec;
  if ent <> 6 then raise exception 'FALHA: RF-16 entregue deveria ser 6 (é %)', ent; end if;

  -------------------------------------------------------------- RF-15
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', v1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.registrar_sinais('[]'::jsonb);
    raise exception 'FALHA: RF-15 cidadão registrou sinais';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  if public.registrar_sinais(jsonb_build_array(jsonb_build_object(
       'tipo', 'duplicado', 'ids', jsonb_build_array(loc::text), 'explicacao', 'teste'))) <> 1 then
    raise exception 'FALHA: RF-15 sinal novo não foi gravado';
  end if;
  if public.registrar_sinais(jsonb_build_array(jsonb_build_object(
       'tipo', 'duplicado', 'ids', jsonb_build_array(loc::text), 'explicacao', 'teste'))) <> 0 then
    raise exception 'FALHA: RF-15 sinal repetido foi duplicado';
  end if;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', v1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  if exists (select 1 from public.sinais) then
    raise exception 'FALHA: RF-15 cidadão lê sinais';
  end if;
  execute 'reset role';
end;
$$;

-- Simulador LoRa (RF-14): só a Defesa Civil; tudo simulado; OK é idempotente.
do $$
declare
  dc constant uuid := '00000000-0000-0000-0000-0000000000d1';
  v1 constant uuid := '00000000-0000-0000-0000-0000000000b2';
  cod text; nec uuid; n integer; o text; ent integer;
begin
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', v1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.lora_novo('alojamento', 'Alojamento LoRa X', 'R Teste 1');
    raise exception 'FALHA: RF-14 cidadão usou o gateway LoRa';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  cod := public.lora_novo('alojamento', 'Alojamento LoRa teste', 'R GOMES CARNEIRO 1200');
  if cod !~ '^L[0-9]+$' then raise exception 'FALHA: RF-14 código LoRa inesperado (%)', cod; end if;
  execute 'reset role';
  if (select origem from public.locais where codigo_lora = cod) <> 'simulado' then
    raise exception 'FALHA: RF-14 local LoRa não nasceu simulado';
  end if;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.lora_necessidade('L99999', 'Arroz', 15, true);
    raise exception 'FALHA: RF-14 aceitou código desconhecido';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  nec := public.lora_necessidade(cod, 'Arroz (kg)', 15, true);
  perform public.lora_tarefa(cod, 'Limpeza', 10, now() + interval '1 day');
  execute 'reset role';
  select origem into o from public.necessidades where id = nec;
  if o <> 'simulado' then raise exception 'FALHA: RF-14 necessidade LoRa não é simulada'; end if;
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  if public.lora_ok(cod, 'arroz') <> 15 then raise exception 'FALHA: RF-14 OK não fechou o saldo'; end if;
  if public.lora_ok(cod, 'arroz') <> 0 then raise exception 'FALHA: RF-14 OK repetido alterou algo'; end if;
  execute 'reset role';
  select entregue into ent from public.necessidades where id = nec;
  if ent <> 15 then raise exception 'FALHA: RF-14 entregue deveria ser 15 (é %)', ent; end if;

  -- o código curto não é público
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  begin
    perform codigo_lora from public.locais limit 1;
    raise exception 'FALHA: RF-14 anônimo leu codigo_lora';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  execute 'reset role';
end;
$$;

-- Privacidade dos afetados (DEC-14, RF-18): o público não recebe endereço de afetado.
do $$
declare
  dc constant uuid := '00000000-0000-0000-0000-0000000000d1';
  v1 constant uuid := '00000000-0000-0000-0000-0000000000b2';
  l_ponto uuid; l_area uuid; l_aloj uuid; r record; n integer;
begin
  execute 'reset role';
  insert into public.locais (tipo, nome, endereco, lat, lng, autor_nome, origem) values
    ('ponto_coleta', 'Ponto DEC14', 'Rua das Flores, 120, Fragata, Pelotas', -31.76123, -52.34567, 't', 'simulado'),
    ('area_recuperacao', 'Area DEC14', 'Rua 15 de Novembro, 120, Areal, Pelotas', -31.76123, -52.34567, 't', 'simulado'),
    ('alojamento', 'Aloj DEC14', 'Rua das Palmeiras, 45, Fragata, Pelotas - RS', -31.76123, -52.34567, 't', 'simulado');
  select id into l_ponto from public.locais where nome = 'Ponto DEC14';
  select id into l_area from public.locais where nome = 'Area DEC14';
  select id into l_aloj from public.locais where nome = 'Aloj DEC14';

  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  select endereco, lat, lng into r from public.locais where id = l_ponto;
  if r.endereco <> 'Rua das Flores, 120, Fragata, Pelotas' or r.lat <> -31.76123 then
    raise exception 'FALHA: RF-18 ponto de coleta deveria ser público e exato (%, %)', r.endereco, r.lat;
  end if;
  select endereco, lat, lng into r from public.locais where id = l_area;
  if r.endereco ~ '120' or r.endereco not like 'Rua 15 de Novembro%' or r.lat <> -31.761 then
    raise exception 'FALHA: RF-18 área em recuperação mostra número ou pino exato (%, %)', r.endereco, r.lat;
  end if;
  select endereco, lat, lng into r from public.locais where id = l_aloj;
  if r.endereco <> 'Fragata' or r.lat <> -31.76 or r.lng <> -52.35 then
    raise exception 'FALHA: RF-18 alojamento deveria mostrar só o bairro e pino em área (%, %, %)', r.endereco, r.lat, r.lng;
  end if;
  begin
    perform endereco_completo from public.locais limit 1;
    raise exception 'FALHA: RF-18 anônimo leu endereco_completo';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  begin
    perform lat_exata from public.locais limit 1;
    raise exception 'FALHA: RF-18 anônimo leu lat_exata';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  begin
    perform * from public.local_completo(l_aloj);
    raise exception 'FALHA: RF-18 anônimo chamou local_completo';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  -- doador autenticado: mesma coisa
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', v1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform * from public.local_completo(l_aloj);
    raise exception 'FALHA: RF-18 doador leu o endereço completo do alojamento';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  begin
    perform endereco_completo from public.locais limit 1;
    raise exception 'FALHA: RF-18 doador leu endereco_completo';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  -- Defesa Civil vê o completo
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select * into r from public.local_completo(l_aloj);
  if r.r_endereco <> 'Rua das Palmeiras, 45, Fragata, Pelotas - RS' or r.r_lat <> -31.76123 then
    raise exception 'FALHA: RF-18 Defesa Civil não recebeu o endereço completo (%)', r.r_endereco;
  end if;

  -- editar o endereço não vaza: o público continua reduzido
  perform public.editar_local(l_aloj, null, 'Rua Nova, 9, Areal, Pelotas', null);
  execute 'reset role';
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role anon';
  if (select endereco from public.locais where id = l_aloj) <> 'Areal' then
    raise exception 'FALHA: RF-18 edição do alojamento vazou a rua';
  end if;

  -- orientação: ponto de coleta mais próximo, sem alojamento nem área
  select count(*) into n from public.ponto_coleta_mais_proximo(-31.7612, -52.3456) p
   where p.r_local in (l_aloj, l_area);
  if n <> 0 then raise exception 'FALHA: RF-18 orientação apontou alojamento ou área'; end if;
  if (select p.r_local from public.ponto_coleta_mais_proximo(-31.7612, -52.3456) p limit 1) <> l_ponto then
    raise exception 'FALHA: RF-18 o ponto de coleta mais próximo deveria vir primeiro';
  end if;
  execute 'reset role';
end;
$$;

-- Fotos (DEC-12): remoção pela Defesa Civil e fila de arquivos a apagar.
do $$
declare
  dc constant uuid := '00000000-0000-0000-0000-0000000000d1';
  v1 constant uuid := '00000000-0000-0000-0000-0000000000b2';
  l_a uuid; l_b uuid; l_c uuid; n integer;
begin
  execute 'reset role';
  insert into public.locais (tipo, nome, endereco, lat, lng, foto_path, autor_nome, origem) values
    ('ponto_coleta', 'Foto A DEC12', 'Rua A', -31.7, -52.3, 'u1/a.jpg', 't', 'simulado'),
    ('alojamento', 'Foto B DEC12', 'Rua B, Centro', -31.7, -52.3, 'u1/b.jpg', 't', 'simulado'),
    ('ponto_coleta', 'Foto C DEC12', 'Rua C', -31.7, -52.3, 'u1/c.jpg', 't', 'simulado');
  select id into l_a from public.locais where nome = 'Foto A DEC12';
  select id into l_b from public.locais where nome = 'Foto B DEC12';
  select id into l_c from public.locais where nome = 'Foto C DEC12';

  perform set_config('request.jwt.claims', json_build_object('sub', v1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.remover_foto_local(l_a, 'foto com rosto identificável');
    raise exception 'FALHA: DEC-12 doador removeu foto';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  begin
    perform * from public.fotos_a_apagar();
    raise exception 'FALHA: DEC-12 doador viu a fila de fotos';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.remover_foto_local(l_a, 'curto');
    raise exception 'FALHA: DEC-12 remoção sem motivo aceita';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  perform public.remover_foto_local(l_a, 'foto com rosto identificável');
  begin
    perform public.remover_foto_local(l_a, 'foto com rosto identificável');
    raise exception 'FALHA: DEC-12 removeu foto que já não existe';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  -- remover o local apaga a foto (alojamento vai para o bucket privado)
  perform public.alterar_status_local(l_b, 'removido');
  execute 'reset role';
  if exists (select 1 from public.locais where id in (l_a, l_b) and foto_path is not null) then
    raise exception 'FALHA: DEC-12 o local ficou com a foto';
  end if;
  if (select bucket from private.fotos_a_apagar where caminho = 'u1/b.jpg') <> 'fotos-privadas' then
    raise exception 'FALHA: DEC-12 foto de alojamento deveria estar no bucket privado';
  end if;
  if (select bucket from private.fotos_a_apagar where caminho = 'u1/a.jpg') <> 'locais-fotos' then
    raise exception 'FALHA: DEC-12 foto de ponto de coleta deveria estar no bucket público';
  end if;
  if not exists (select 1 from public.auditoria where acao = 'remover_foto' and entidade_id = l_a) then
    raise exception 'FALHA: DEC-12 remoção sem auditoria';
  end if;

  -- a fila é só da Defesa Civil e se esvazia ao confirmar
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.fotos_a_apagar() where r_caminho in ('u1/a.jpg', 'u1/b.jpg');
  if n <> 2 then raise exception 'FALHA: DEC-12 fila deveria ter 2 fotos (tem %)', n; end if;
  perform public.fotos_apagadas(array['u1/a.jpg', 'u1/b.jpg']);
  select count(*) into n from public.fotos_a_apagar() where r_caminho in ('u1/a.jpg', 'u1/b.jpg');
  if n <> 0 then raise exception 'FALHA: DEC-12 fila não esvaziou'; end if;
  execute 'reset role';
end;
$$;

-- Selo "Confirmado pela comunidade" (DEC-11, RF-11).
do $$
declare
  dc constant uuid := '00000000-0000-0000-0000-0000000000d1';
  cid constant uuid := '00000000-0000-0000-0000-0000000000c1';
  conf constant uuid := '00000000-0000-0000-0000-0000000dec11';
  l_ok uuid; l_semcoord uuid; l_dc uuid; l_meu uuid; s text; n integer;
begin
  execute 'reset role';
  insert into auth.users (id, email, aud, role) values
    (conf, 'conf@teste.local', 'authenticated', 'authenticated');
  update public.profiles set papel = 'informante' where id = conf;
  insert into public.locais (tipo, nome, endereco, lat, lng, autor_nome, origem, criado_por, selo) values
    ('ponto_coleta', 'Conf OK DEC11', 'Rua A', -31.7600, -52.3400, 't', 'simulado', dc, 'informado'),
    ('ponto_coleta', 'Conf Sem Coord DEC11', 'Rua B', null, null, 't', 'simulado', dc, 'informado'),
    ('ponto_coleta', 'Conf DC DEC11', 'Rua C', -31.7600, -52.3400, 't', 'pendente', dc, 'defesa_civil'),
    ('ponto_coleta', 'Conf Meu DEC11', 'Rua D', -31.7600, -52.3400, 't', 'simulado', conf, 'informado');
  select id into l_ok from public.locais where nome = 'Conf OK DEC11';
  select id into l_semcoord from public.locais where nome = 'Conf Sem Coord DEC11';
  select id into l_dc from public.locais where nome = 'Conf DC DEC11';
  select id into l_meu from public.locais where nome = 'Conf Meu DEC11';

  -- cidadão comum não confirma
  perform set_config('request.jwt.claims', json_build_object('sub', cid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.confirmar_local_comunidade(l_ok, -31.7600, -52.3400, cid || '/f.jpg');
    raise exception 'FALHA: DEC-11 cidadão confirmou';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', conf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.confirmar_local_comunidade(l_meu, -31.7600, -52.3400, conf || '/f.jpg');
    raise exception 'FALHA: DEC-11 quem criou confirmou o próprio local';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  begin
    perform public.confirmar_local_comunidade(l_ok, -31.7700, -52.3400, conf || '/f.jpg');
    raise exception 'FALHA: DEC-11 confirmou a mais de 300 m';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  begin
    perform public.confirmar_local_comunidade(l_ok, null, null, conf || '/f.jpg');
    raise exception 'FALHA: DEC-11 confirmou sem localização';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  begin
    perform public.confirmar_local_comunidade(l_ok, -31.7600, -52.3400, null);
    raise exception 'FALHA: DEC-11 confirmou sem foto';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  begin
    perform public.confirmar_local_comunidade(l_ok, -31.7600, -52.3400, cid || '/f.jpg');
    raise exception 'FALHA: DEC-11 aceitou foto de outra pasta';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  begin
    perform public.confirmar_local_comunidade(l_semcoord, -31.7600, -52.3400, conf || '/f.jpg');
    raise exception 'FALHA: DEC-11 confirmou local sem coordenadas';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;

  -- caminho feliz, a 100 m
  s := public.confirmar_local_comunidade(l_ok, -31.7609, -52.3400, conf || '/f.jpg');
  if s <> 'comunidade' then raise exception 'FALHA: DEC-11 selo esperado comunidade (%)', s; end if;
  -- repetir não muda nada nem duplica o registro
  s := public.confirmar_local_comunidade(l_ok, -31.7609, -52.3400, conf || '/g.jpg');
  if s <> 'comunidade' then raise exception 'FALHA: DEC-11 repetição mudou o selo (%)', s; end if;
  -- nunca rebaixa o selo da Defesa Civil
  s := public.confirmar_local_comunidade(l_dc, -31.7600, -52.3400, conf || '/f.jpg');
  if s <> 'defesa_civil' then raise exception 'FALHA: DEC-11 mexeu no selo da Defesa Civil (%)', s; end if;
  execute 'reset role';
  select count(*) into n from public.auditoria where acao = 'confirmar_comunidade' and entidade_id = l_ok;
  if n <> 1 then raise exception 'FALHA: DEC-11 auditoria deveria ter 1 registro (tem %)', n; end if;
  if (select selo from public.locais where id = l_dc) <> 'defesa_civil' then
    raise exception 'FALHA: DEC-11 selo da Defesa Civil mudou';
  end if;
end;
$$;

-- RF-13: reenvio da mesma operação (chave de idempotência) não duplica reserva nem entrega.
do $$
declare
  inf constant uuid := '00000000-0000-0000-0000-0000000000d1';
  cid constant uuid := '00000000-0000-0000-0000-0000000000c1';
  k1 constant uuid := '11111111-1111-1111-1111-111111111111';
  k2 constant uuid := '22222222-2222-2222-2222-222222222222';
  loc uuid; nec uuid; ra uuid; ca text; rb uuid; cb text; n integer; ent integer; qtd integer;
begin
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  loc := public.criar_local('ponto_coleta', 'Ponto Idempotência', 'Rua I, 1', null, null, inf || '/i.jpg');
  nec := public.criar_necessidade(loc, 'Arroz', 'geral', 10, now() + interval '2 days');

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', cid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select reserva_id, codigo_reserva into ra, ca from public.reservar(nec, 3, k1);
  select reserva_id, codigo_reserva into rb, cb from public.reservar(nec, 3, k1);
  if ra <> rb or ca <> cb then raise exception 'FALHA: RF-13 reenvio de reservar criou outra reserva'; end if;
  select reservado into ent from public.necessidades where id = nec;
  if ent <> 3 then raise exception 'FALHA: RF-13 reservar reenviado somou de novo (%)', ent; end if;
  -- chave nova é outra operação
  select reserva_id into rb from public.reservar(nec, 2, k2);
  if rb = ra then raise exception 'FALHA: RF-13 chave nova devolveu a mesma reserva'; end if;

  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', inf, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform * from public.confirmar_entrega(ca, k1);
  select qtd_confirmada into qtd from public.confirmar_entrega(ca, k1);
  if qtd <> 3 then raise exception 'FALHA: RF-13 reenvio de confirmar devolveu %', qtd; end if;
  select entregue into ent from public.necessidades where id = nec;
  if ent <> 3 then raise exception 'FALHA: RF-13 confirmar reenviado somou de novo (%)', ent; end if;
  -- sem chave, reutilizar o código continua falhando
  begin
    perform public.confirmar_entrega(ca);
    raise exception 'FALHA: RF-13 reutilizou o código sem chave';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  -- a chave de outro usuário não devolve a confirmação alheia
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', cid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    perform public.confirmar_entrega(ca, k1);
    raise exception 'FALHA: RF-13 doador reaproveitou chave de confirmação alheia';
  exception when others then if sqlerrm like 'FALHA%' then raise; end if; end;
  execute 'reset role';
end;
$$;

-- LoRa com endereço sem vírgulas: bairro reconhecido e coordenada do bairro (sem vazar o número).
do $$
declare
  dc constant uuid := '00000000-0000-0000-0000-0000000000d1';
  cod text; r record;
begin
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', dc, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.criar_local('alojamento', 'Alojamento Navegantes Teste', 'Rua Teste, Navegantes', -31.7810, -52.3230, dc || '/n.jpg');
  cod := public.lora_novo('alojamento', 'Alojamento LoRa Navegantes', 'R GOMES CARNEIRO 1200 NAVEGANTES');
  execute 'reset role';
  select endereco, lat, lng into r from public.locais where codigo_lora = cod;
  if r.endereco <> 'Navegantes' then raise exception 'FALHA: LoRa bairro esperado Navegantes (%)', r.endereco; end if;
  if r.lat is null or r.lng is null then raise exception 'FALHA: LoRa sem coordenada do bairro'; end if;
  if r.endereco like '%1200%' then raise exception 'FALHA: LoRa vazou o número'; end if;
end;
$$;

select 'testes P0 ok' as resultado;
rollback;
