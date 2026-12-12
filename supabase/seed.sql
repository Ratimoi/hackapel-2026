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
