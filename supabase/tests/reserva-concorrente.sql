-- RF-04: duas contas disputam o mesmo saldo em conexões independentes.
-- Executar com rodar-concorrencia.sh, que cria e remove o banco descartável.
create extension dblink;

insert into auth.users (id, email, aud, role) values
  ('00000000-0000-4000-8000-000000000101', 'camila@teste.local', 'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-000000000102', 'doador@teste.local', 'authenticated', 'authenticated');
insert into public.locais (id, nome, tipo, endereco, origem) values
  ('00000000-0000-4000-8000-000000000103', 'Ponto de teste', 'ponto_coleta', 'Rua Exemplo, 10', 'simulado');
insert into public.necessidades (id, local_id, item, categoria, meta, validade, origem) values
  ('00000000-0000-4000-8000-000000000104', '00000000-0000-4000-8000-000000000103',
   'Água', 'geral', 10, now() + interval '1 day', 'simulado');

do $$
declare
  camila constant uuid := '00000000-0000-4000-8000-000000000101';
  segundo_doador constant uuid := '00000000-0000-4000-8000-000000000102';
  pedido constant uuid := '00000000-0000-4000-8000-000000000104';
  conexao text := format('host=%s port=%s dbname=%s user=%s',
    current_setting('unix_socket_directories'), current_setting('port'), current_database(), current_user);
  consulta text := format('select reserva_id, codigo_reserva from public.reservar(%L, 6)', pedido);
  pid_camila integer;
  pid_segundo integer;
  codigo text;
  erro text;
  limite timestamptz;
begin
  perform dblink_connect('camila', conexao);
  perform dblink_connect('segundo_doador', conexao);
  select pid into strict pid_camila from dblink('camila', 'select pg_backend_pid()') as t(pid integer);
  select pid into strict pid_segundo from dblink('segundo_doador', 'select pg_backend_pid()') as t(pid integer);

  perform dblink_exec('camila', 'begin');
  perform dblink_exec('camila', 'set local role authenticated');
  perform dblink_exec('camila', format('set local request.jwt.claim.sub = %L', camila));
  select codigo_reserva into strict codigo
    from dblink('camila', consulta) as r(reserva_id uuid, codigo_reserva text);
  if codigo is null or codigo !~ '^[0-9]{6}$' then
    raise exception 'FALHA: RF-04 primeira reserva não retornou código de seis dígitos';
  end if;

  perform dblink_exec('segundo_doador', 'begin');
  perform dblink_exec('segundo_doador', 'set local role authenticated');
  perform dblink_exec('segundo_doador', format('set local request.jwt.claim.sub = %L', segundo_doador));
  perform dblink_exec('segundo_doador', 'set local statement_timeout = ''10s''');
  if dblink_send_query('segundo_doador', consulta) <> 1 then
    raise exception 'FALHA: RF-04 segunda consulta não foi iniciada';
  end if;

  -- Só confirma a primeira reserva depois que o PostgreSQL observar a segunda esperando por ela.
  limite := clock_timestamp() + interval '5 seconds';
  loop
    exit when pid_camila = any(pg_blocking_pids(pid_segundo));
    if dblink_is_busy('segundo_doador') = 0 or clock_timestamp() >= limite then
      raise exception 'FALHA: RF-04 a segunda sessão não esperou pela primeira reserva';
    end if;
    perform pg_sleep(0.02);
  end loop;

  perform dblink_exec('camila', 'commit');
  if exists (select 1 from dblink_get_result('segundo_doador', false) as r(reserva_id uuid, codigo_reserva text)) then
    raise exception 'FALHA: RF-04 a segunda reserva excedeu o saldo e foi aceita';
  end if;
  erro := dblink_error_message('segundo_doador');
  if erro is null or erro not like '%A quantidade excede o que ainda falta.%' then
    raise exception 'FALHA: RF-04 erro esperado de saldo insuficiente, veio %', erro;
  end if;
  -- A interface assíncrona exige consumir o resultado vazio final antes de reutilizar a conexão.
  perform * from dblink_get_result('segundo_doador', false) as r(reserva_id uuid, codigo_reserva text);
  perform dblink_exec('segundo_doador', 'rollback');
  perform dblink_disconnect('camila');
  perform dblink_disconnect('segundo_doador');

  if (select count(*) from public.reservas where necessidade_id = pedido) <> 1 or not exists (
    select 1 from public.reservas
     where necessidade_id = pedido and user_id = camila and quantidade = 6 and status = 'reservada'
  ) then
    raise exception 'FALHA: RF-04 deveria existir somente a reserva de 6 unidades da Camila';
  end if;
  if not exists (
    select 1 from public.necessidades_ativas()
     where necessidade_id = pedido and qtd_reservada = 6 and qtd_entregue = 0 and saldo = 4
  ) then
    raise exception 'FALHA: RF-04 a lista deveria exibir 6 unidades reservadas e saldo de 4';
  end if;
  raise notice 'RF-04: reserva concorrente passou (6 reservadas, saldo de 4).';
end;
$$;
