-- Dados fictícios da demonstração (seed refeito em 2026-12-13), conforme docs/TESTES_E_DEMO.md.

begin;

insert into public.locais (id, tipo, nome, endereco, lat, lng, autor_nome, selo, status, origem) values
  ('10000000-0000-4000-8000-000000000001', 'ponto_coleta', 'Quadra do Colégio Pelotense (simulado)', 'Rua Félix da Cunha, s/n, Centro', -31.7685, -52.3425, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('10000000-0000-4000-8000-000000000002', 'ponto_coleta', 'Salão da Igreja do Fragata (simulado)', 'Praça do Fragata, s/n, Fragata', -31.7545, -52.369, 'Demonstração', 'comunidade', 'ativo', 'simulado'),
  ('10000000-0000-4000-8000-000000000003', 'ponto_coleta', 'Associação de Moradores do Areal (simulado)', 'Avenida do Areal, s/n, Areal', -31.757, -52.309, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('10000000-0000-4000-8000-000000000004', 'ponto_coleta', 'Centro Comunitário das Três Vendas (simulado)', 'Praça das Três Vendas, s/n, Três Vendas', -31.73, -52.344, 'Demonstração', 'comunidade', 'ativo', 'simulado'),
  ('10000000-0000-4000-8000-000000000005', 'ponto_coleta', 'Clube Social do Simões Lopes (simulado)', 'Praça do Simões Lopes, s/n, Simões Lopes', -31.751, -52.332, 'Demonstração', 'informado', 'pausado', 'simulado'),
  ('10000000-0000-4000-8000-000000000006', 'alojamento', 'Escola Municipal do Laranjal (simulado)', 'Bairro Laranjal', -31.769, -52.226, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('10000000-0000-4000-8000-000000000007', 'alojamento', 'Ginásio do Navegantes (simulado)', 'Bairro Navegantes', -31.78, -52.321, 'Demonstração', 'comunidade', 'ativo', 'simulado'),
  ('10000000-0000-4000-8000-000000000008', 'alojamento', 'Salão Paroquial do Porto (simulado)', 'Bairro Porto', -31.7825, -52.331, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('10000000-0000-4000-8000-000000000009', 'area_recuperacao', 'Rua Gonçalves Chaves (simulado)', 'Rua Gonçalves Chaves, Centro', -31.765, -52.34, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('10000000-0000-4000-8000-000000000010', 'area_recuperacao', 'Beco do Navegantes (simulado)', 'Beco do Navegantes, bairro Navegantes', -31.784, -52.319, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('10000000-0000-4000-8000-000000000011', 'area_recuperacao', 'Estrada do Laranjal (simulado)', 'Estrada do Laranjal, bairro Laranjal', -31.772, -52.233, 'Demonstração', 'informado', 'ativo', 'simulado'),
  ('10000000-0000-4000-8000-000000000012', 'area_recuperacao', 'Rua Santos Dumont (simulado)', 'Rua Santos Dumont, bairro Areal', -31.76, -52.305, 'Demonstração', 'informado', 'pausado', 'simulado')
on conflict (id) do update set nome = excluded.nome, tipo = excluded.tipo, endereco = excluded.endereco, lat = excluded.lat, lng = excluded.lng, selo = excluded.selo, status = excluded.status where locais.origem = 'simulado';

insert into public.necessidades (id, local_id, item, categoria, meta, reservado, entregue, validade, urgente, status, origem) values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Água potável (garrafas 1,5 L)', 'geral', 180, 0, 0, now() + interval '3 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'Cobertores', 'geral', 60, 5, 40, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'Alimentos não perecíveis (kg)', 'geral', 250, 0, 80, now() + interval '3 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000002', 'Fraldas infantis (pacotes)', 'geral', 70, 0, 0, now() + interval '10 hours', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000002', 'Leite em pó (latas 400 g)', 'geral', 50, 8, 0, now() + interval '3 days', true, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000002', 'Kits de higiene', 'geral', 40, 0, 40, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000003', 'Ração para cães e gatos (kg)', 'geral', 120, 20, 30, now() + interval '4 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000003', 'Botas de borracha (pares)', 'geral', 35, 0, 0, now() - interval '1 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000004', 'Colchões de solteiro', 'geral', 25, 0, 10, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000004', 'Lanternas e pilhas (kits)', 'geral', 20, 0, 0, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000005', 'Agasalhos', 'geral', 50, 0, 0, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000006', 'Água potável (garrafas 1,5 L)', 'geral', 150, 0, 0, now() + interval '20 hours', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000013', '10000000-0000-4000-8000-000000000006', 'Insulina (frascos)', 'medicamento', 8, 0, 0, now() + interval '1 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000014', '10000000-0000-4000-8000-000000000006', 'Roupas infantis (peças)', 'geral', 90, 0, 15, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000015', '10000000-0000-4000-8000-000000000007', 'Colchões de solteiro', 'geral', 40, 0, 5, now() + interval '3 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000016', '10000000-0000-4000-8000-000000000007', 'Cobertores', 'geral', 50, 0, 0, now() + interval '2 days', false, 'pausada', 'simulado'),
  ('20000000-0000-4000-8000-000000000017', '10000000-0000-4000-8000-000000000007', 'Alimentos para bebês (potes)', 'geral', 45, 0, 0, now() + interval '2 days', true, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000018', '10000000-0000-4000-8000-000000000008', 'Kits de higiene', 'geral', 60, 0, 0, now() + interval '3 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000019', '10000000-0000-4000-8000-000000000009', 'Pás e rodos (unidades)', 'geral', 30, 0, 0, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000020', '10000000-0000-4000-8000-000000000010', 'Luvas e máscaras (caixas)', 'geral', 25, 0, 0, now() + interval '36 hours', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000021', '10000000-0000-4000-8000-000000000011', 'Sacos de lixo (rolos)', 'geral', 50, 0, 0, now() + interval '2 days', false, 'ativa', 'simulado'),
  ('20000000-0000-4000-8000-000000000022', '10000000-0000-4000-8000-000000000012', 'Produtos de limpeza (kits)', 'geral', 30, 0, 0, now() + interval '2 days', false, 'ativa', 'simulado')
on conflict (id) do update set reservado = excluded.reservado, entregue = excluded.entregue where necessidades.origem = 'simulado' and necessidades.reservado = 0 and necessidades.entregue = 0 and not exists (select 1 from public.reservas r where r.necessidade_id = necessidades.id);

insert into public.tarefas (id, local_id, titulo, vagas, inscritas, inicio, fim, origem) values
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000009', 'Mutirão de limpeza do Centro', 20, 0, now() + interval '1 days', now() + interval '1 days' + interval '4 hours', 'simulado'),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000010', 'Retirada de entulho', 8, 7, now() + interval '2 days', now() + interval '2 days' + interval '3 hours', 'simulado'),
  ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000008', 'Triagem de doações', 4, 4, now() + interval '1 days', now() + interval '1 days' + interval '2 hours', 'simulado'),
  ('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000011', 'Limpeza de valas', 10, 0, now() - interval '2 days', now() - interval '2 days' + interval '3 hours', 'simulado'),
  ('30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000007', 'Apoio no alojamento', 6, 2, now() + interval '1 days', now() + interval '1 days' + interval '4 hours', 'simulado'),
  ('30000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000001', 'Distribuição de alimentos', 12, 3, now() + interval '1 days', now() + interval '1 days' + interval '3 hours', 'simulado')
on conflict (id) do nothing;

commit;
