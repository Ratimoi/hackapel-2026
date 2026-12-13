-- Dados fictícios da demonstração, conforme docs/TESTES_E_DEMO.md.

begin;

insert into public.locais (id, tipo, nome, endereco, lat, lng, autor_nome, selo, status, origem) values
  ('00000000-0000-4000-8000-000000000001', 'ponto_coleta', 'Ginásio Municipal (simulado)', 'Rua Exemplo, s/n, Centro', -31.7640, -52.3410, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000002', 'area_recuperacao', 'Rua do Navegantes (simulado)', 'Rua do Navegantes, bairro Navegantes', -31.7830, -52.3200, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000003', 'ponto_coleta', 'Escola do Fragata (simulado)', 'Praça do Fragata, s/n, Fragata', -31.7550, -52.3700, 'Demonstração', 'comunidade', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000004', 'ponto_coleta', 'Paróquia das Três Vendas (simulado)', 'Praça das Três Vendas, s/n, Três Vendas', -31.7290, -52.3420, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000005', 'ponto_coleta', 'Ginásio do Areal (simulado)', 'Avenida do Areal, s/n, Areal', -31.7560, -52.3080, 'Demonstração', 'comunidade', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000006', 'alojamento', 'Salão comunitário do Navegantes (simulado)', 'Bairro Navegantes', -31.7810, -52.3230, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000007', 'alojamento', 'Escola do Laranjal (simulado)', 'Bairro Laranjal', -31.7680, -52.2250, 'Demonstração', 'comunidade', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000008', 'area_recuperacao', 'Avenida do Laranjal (simulado)', 'Avenida Rio Grande do Sul, bairro Laranjal', -31.7700, -52.2300, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000009', 'area_recuperacao', 'Rua do Porto (simulado)', 'Rua Conde de Porto Alegre, bairro Porto', -31.7800, -52.3350, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000010', 'ponto_coleta', 'ONG Mãos Unidas do Simões Lopes (simulado)', 'Praça do Simões Lopes, s/n, Simões Lopes', -31.7520, -52.3330, 'Demonstração', 'informado', 'pausado', 'simulado')
on conflict (id) do update set nome = excluded.nome, tipo = excluded.tipo, endereco = excluded.endereco, lat = excluded.lat, lng = excluded.lng, selo = excluded.selo, status = excluded.status where locais.origem = 'simulado';

insert into public.necessidades (id, local_id, item, categoria, meta, reservado, entregue, validade, urgente, status, origem) values
  ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-000000000001', 'Água potável (garrafas 1,5 L)', 'geral', 200, 0, 0, now() + interval '3 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-000000000001', 'Cobertores', 'geral', 50, 4, 40, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000a3', '00000000-0000-4000-8000-000000000002', 'Voluntários para limpeza (pás e rodos)', 'geral', 20, 0, 0, now() + interval '1 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000a4', '00000000-0000-4000-8000-000000000001', 'Fraldas geriátricas (pacotes)', 'geral', 30, 0, 5, now() + interval '12 hours', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000a5', '00000000-0000-4000-8000-000000000003', 'Leite em pó (latas 400 g)', 'geral', 60, 10, 0, now() + interval '3 days', true, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000a6', '00000000-0000-4000-8000-000000000003', 'Kits de higiene', 'geral', 40, 0, 0, now() - interval '1 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000a7', '00000000-0000-4000-8000-000000000004', 'Colchões de solteiro', 'geral', 15, 0, 15, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000a8', '00000000-0000-4000-8000-000000000005', 'Ração para cães (kg)', 'geral', 100, 20, 30, now() + interval '4 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000a9', '00000000-0000-4000-8000-000000000006', 'Roupas infantis (peças)', 'geral', 80, 0, 10, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-000000000006', 'Insulina (frascos)', 'medicamento', 10, 0, 0, now() + interval '1 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-000000000007', 'Água potável (garrafas 1,5 L)', 'geral', 120, 0, 0, now() + interval '20 hours', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000b3', '00000000-0000-4000-8000-000000000005', 'Produtos de limpeza (kits)', 'geral', 25, 0, 0, now() + interval '2 days', false, 'pausada', 'simulado'),
  ('00000000-0000-4000-8000-0000000000b4', '00000000-0000-4000-8000-000000000010', 'Agasalhos', 'geral', 50, 0, 0, now() + interval '2 days', false, 'ativa', 'simulado')
on conflict (id) do update set reservado = excluded.reservado, entregue = excluded.entregue where necessidades.origem = 'simulado' and necessidades.reservado = 0 and necessidades.entregue = 0 and not exists (select 1 from public.reservas r where r.necessidade_id = necessidades.id);

insert into public.tarefas (id, local_id, titulo, vagas, inscritas, inicio, fim, origem) values
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-000000000002', 'Mutirão de limpeza', 20, 0, now() + interval '1 days', now() + interval '1 days' + interval '4 hours', 'simulado'),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-000000000008', 'Retirada de entulho', 8, 7, now() + interval '2 days', now() + interval '2 days' + interval '3 hours', 'simulado'),
  ('00000000-0000-4000-8000-0000000000c3', '00000000-0000-4000-8000-000000000006', 'Triagem de doações', 4, 4, now() + interval '1 days', now() + interval '1 days' + interval '2 hours', 'simulado'),
  ('00000000-0000-4000-8000-0000000000c4', '00000000-0000-4000-8000-000000000009', 'Limpeza de bueiros', 10, 0, now() - interval '2 days', now() - interval '2 days' + interval '3 hours', 'simulado')
on conflict (id) do nothing;

-- Ampliação: mais locais, necessidades e tarefas simulados (bairros de Pelotas).
insert into public.locais (id, tipo, nome, endereco, lat, lng, autor_nome, selo, status, origem) values
  ('00000000-0000-4000-8000-000000000011', 'ponto_coleta', 'Centro comunitário do Barro Duro (simulado)', 'Praça do Barro Duro, s/n, Barro Duro', -31.7420, -52.3100, 'Demonstração', 'comunidade', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000012', 'ponto_coleta', 'Escola da Cohab Tablada (simulado)', 'Praça da Cohab Tablada, s/n, Cohab Tablada', -31.7900, -52.3800, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000013', 'ponto_coleta', 'Salão da Paróquia do São Gonçalo (simulado)', 'Praça do São Gonçalo, s/n, São Gonçalo', -31.7960, -52.3300, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000014', 'ponto_coleta', 'Clube do Santa Terezinha (simulado)', 'Praça Santa Terezinha, s/n, Santa Terezinha', -31.7470, -52.3600, 'Demonstração', 'comunidade', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000015', 'alojamento', 'Ginásio do Fragata (simulado)', 'Bairro Fragata', -31.7500, -52.3650, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000016', 'alojamento', 'Escola do Areal (simulado)', 'Bairro Areal', -31.7590, -52.3100, 'Demonstração', 'comunidade', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000017', 'alojamento', 'Centro comunitário do Porto (simulado)', 'Bairro Porto', -31.7820, -52.3300, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000018', 'area_recuperacao', 'Rua Santa Cruz (simulado)', 'Rua Santa Cruz, bairro Fragata', -31.7530, -52.3680, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000019', 'area_recuperacao', 'Rua Almirante Barroso (simulado)', 'Rua Almirante Barroso, bairro Porto', -31.7790, -52.3370, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('00000000-0000-4000-8000-000000000020', 'area_recuperacao', 'Avenida Duque de Caxias (simulado)', 'Avenida Duque de Caxias, bairro Três Vendas', -31.7310, -52.3450, 'Demonstração', 'informado', 'pausado', 'simulado')
on conflict (id) do update set nome = excluded.nome, tipo = excluded.tipo, endereco = excluded.endereco, lat = excluded.lat, lng = excluded.lng, selo = excluded.selo, status = excluded.status where locais.origem = 'simulado';

insert into public.necessidades (id, local_id, item, categoria, meta, reservado, entregue, validade, urgente, status, origem) values
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-000000000011', 'Água potável (garrafas 1,5 L)', 'geral', 150, 0, 0, now() + interval '3 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-000000000011', 'Cobertores', 'geral', 60, 0, 55, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000d3', '00000000-0000-4000-8000-000000000011', 'Alimentos não perecíveis (kg)', 'geral', 300, 0, 100, now() + interval '3 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000d4', '00000000-0000-4000-8000-000000000012', 'Fraldas infantis (pacotes)', 'geral', 80, 0, 0, now() + interval '10 hours', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000d5', '00000000-0000-4000-8000-000000000012', 'Leite em pó (latas 400 g)', 'geral', 50, 0, 0, now() + interval '3 days', true, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000d6', '00000000-0000-4000-8000-000000000012', 'Kits de higiene', 'geral', 30, 0, 30, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000d7', '00000000-0000-4000-8000-000000000013', 'Colchões de solteiro', 'geral', 20, 0, 10, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000d8', '00000000-0000-4000-8000-000000000013', 'Botas de borracha (pares)', 'geral', 40, 0, 0, now() - interval '1 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000d9', '00000000-0000-4000-8000-000000000014', 'Roupas de cama (conjuntos)', 'geral', 60, 0, 55, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-000000000020', 'Sacos de lixo (rolos)', 'geral', 40, 0, 0, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-000000000012', 'Lanternas e pilhas (kits)', 'geral', 20, 0, 0, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-000000000014', 'Água potável (garrafas 1,5 L)', 'geral', 100, 0, 0, now() + interval '18 hours', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000f2', '00000000-0000-4000-8000-000000000015', 'Colchões de solteiro', 'geral', 30, 0, 5, now() + interval '3 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000f3', '00000000-0000-4000-8000-000000000015', 'Roupas adultas (peças)', 'geral', 100, 0, 20, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000f4', '00000000-0000-4000-8000-000000000016', 'Água potável (garrafas 1,5 L)', 'geral', 200, 0, 40, now() + interval '4 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000f5', '00000000-0000-4000-8000-000000000016', 'Cobertores', 'geral', 40, 0, 0, now() + interval '2 days', false, 'pausada', 'simulado'),
  ('00000000-0000-4000-8000-0000000000f6', '00000000-0000-4000-8000-000000000017', 'Alimentos para bebês (potes)', 'geral', 40, 0, 0, now() + interval '2 days', true, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000f7', '00000000-0000-4000-8000-000000000017', 'Kits de higiene', 'geral', 50, 0, 0, now() + interval '3 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000f8', '00000000-0000-4000-8000-000000000018', 'Pás e rodos (unidades)', 'geral', 30, 0, 0, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('00000000-0000-4000-8000-0000000000f9', '00000000-0000-4000-8000-000000000019', 'Luvas e máscaras (caixas)', 'geral', 25, 0, 0, now() + interval '36 hours', false, 'ativa', 'simulado')
on conflict (id) do update set reservado = excluded.reservado, entregue = excluded.entregue where necessidades.origem = 'simulado' and necessidades.reservado = 0 and necessidades.entregue = 0 and not exists (select 1 from public.reservas r where r.necessidade_id = necessidades.id);

insert into public.tarefas (id, local_id, titulo, vagas, inscritas, inicio, fim, origem) values
  ('00000000-0000-4000-8000-0000000000c5', '00000000-0000-4000-8000-000000000011', 'Distribuição de alimentos', 12, 3, now() + interval '1 days', now() + interval '1 days' + interval '3 hours', 'simulado'),
  ('00000000-0000-4000-8000-0000000000c6', '00000000-0000-4000-8000-000000000015', 'Apoio no alojamento', 6, 6, now() + interval '1 days', now() + interval '1 days' + interval '4 hours', 'simulado'),
  ('00000000-0000-4000-8000-0000000000c7', '00000000-0000-4000-8000-000000000018', 'Mutirão de limpeza de rua', 15, 14, now() + interval '2 days', now() + interval '2 days' + interval '4 hours', 'simulado'),
  ('00000000-0000-4000-8000-0000000000c8', '00000000-0000-4000-8000-000000000013', 'Organização de doações', 8, 0, now() - interval '3 days', now() - interval '3 days' + interval '2 hours', 'simulado')
on conflict (id) do nothing;

commit;
