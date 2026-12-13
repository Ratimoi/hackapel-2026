-- Dados de demonstração. Todos marcados origem = 'simulado' (RF-09): a interface exibe o rótulo.
-- Aplicar: npx supabase db query --remote=<ref> --file supabase/seed.sql --yes
insert into public.locais (id, tipo, nome, endereco, lat, lng, autor_nome, selo, origem, foto_path) values
  ('00000000-0000-4000-8000-000000000001', 'ponto_coleta', 'Ginásio Municipal (simulado)',
   'Rua Exemplo, 100 — Pelotas', -31.7640, -52.3410, 'Demonstração', 'informado', 'simulado', null),
  ('00000000-0000-4000-8000-000000000002', 'area_recuperacao', 'Rua do Navegantes (simulado)',
   'Bairro Navegantes — Pelotas', -31.7330, -52.3000, 'Demonstração', 'informado', 'simulado', null)
on conflict (id) do update set lat = excluded.lat, lng = excluded.lng, selo = excluded.selo;

insert into public.necessidades (id, local_id, item, categoria, meta, validade, origem) values
  ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-000000000001',
   'Água potável (garrafas 1,5 L)', 'geral', 200, now() + interval '3 days', 'simulado'),
  ('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-000000000001',
   'Cobertores', 'geral', 50, now() + interval '2 days', 'simulado'),
  ('00000000-0000-4000-8000-0000000000a3', '00000000-0000-4000-8000-000000000002',
   'Voluntários para limpeza (pás e rodos)', 'geral', 20, now() + interval '1 day', 'simulado')
on conflict (id) do nothing;

-- Tarefas de voluntariado simuladas ("Doar tempo"). As datas são relativas a now(); ao reaplicar o seed
-- elas voltam a ficar no futuro.
insert into public.tarefas (id, local_id, titulo, vagas, inicio, fim, origem) values
  ('00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-000000000001',
   'Separar e embalar doações (simulado)', 10, now() + interval '3 hours', now() + interval '7 hours', 'simulado'),
  ('00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-000000000002',
   'Limpeza da rua com pás e rodos (simulado)', 20, now() + interval '1 day', now() + interval '1 day 5 hours', 'simulado'),
  ('00000000-0000-4000-8000-0000000000b3', '00000000-0000-4000-8000-000000000001',
   'Motorista para transportar doações (simulado)', 3, now() + interval '2 days', now() + interval '2 days 4 hours', 'simulado')
on conflict (id) do update set inicio = excluded.inicio, fim = excluded.fim;
