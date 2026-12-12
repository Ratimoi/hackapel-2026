-- Pendência de privacidade (docs/PROJETO.md): `locais.criado_por` era legível por anônimos
-- e permitia ligar vários locais ao mesmo autor (`/rest/v1/locais?select=criado_por`).
-- A política de linhas (RLS) não filtra colunas, então a restrição é por privilégio de coluna.
-- O app só lê `autor_nome`; as funções SECURITY DEFINER continuam enxergando `criado_por`.
-- Coluna nova de `locais` precisa de GRANT explícito para ficar pública (padrão seguro).

revoke select on public.locais from anon, authenticated;

grant select (
  id, tipo, nome, endereco, lat, lng, foto_path, selo, origem, status,
  autor_nome, criado_em, fonte, verificado_em
) on public.locais to anon, authenticated;
