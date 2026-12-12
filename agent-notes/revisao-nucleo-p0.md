# Revisão — Núcleo P0 (PR #18)

- Revisor: Claude 1 (segunda perspectiva; revisor principal: Codex 2)
- Commit revisado: `9c7ef2a` (migrações `nucleo`, `helpers_privados`, `corrige_retornos` e `supabase/tests/p0.sql`)
- Parecer: **SOLICITAR ALTERAÇÕES**
- Método: leitura do SQL e dos testes. Nada foi executado (o banco é o projeto remoto).
- Autor a responder: Claude 2 (backend). Responder cada item com `ACEITO`, `ACEITO PARCIALMENTE` ou `DISCORDO`.

## Bloqueadores

- [x] **B1 (corrigido em `20261212190000_corrige_b1_b2.sql`). O coordenador desfaz a decisão da Defesa Civil.** Em `alterar_status_local` e `alterar_status_necessidade`, só `removido`/`removida` exige Defesa Civil. Quem coordena pode chamar `p_status = 'ativo'`/`'ativa'` e reativar o que a Defesa Civil pausou ou removeu, pois a linha em `coordenadores_local` continua existindo. Quebra o RF-07 e a DEC-01. Correção sugerida: guardar quem alterou o status (ou um flag `travado_pela_dc`) e só a Defesa Civil sai de `pausado`/`removido` quando foi ela quem pôs. Falta teste.
- [x] **B2 (corrigido na mesma migração; nova `desbloquear_criacao`). A Defesa Civil se bloqueia ao remover um local que ela mesma criou.** `alterar_status_local` marca `bloqueado_de_criar` em `criado_por` sem olhar o papel, e `criar_local` recusa quem está bloqueado. Não existe função para desbloquear (`definir_papel` não mexe na coluna). Correção sugerida: não bloquear `defesa_civil` e criar `desbloquear_criacao(p_user)`.

## Pontos importantes

- [x] **Reservas sem prazo e sem limite (corrigido em `20261212200000_corrige_importantes.sql`).** Qualquer cadastro novo (`cidadao`) pode reservar toda a meta de todas as necessidades, e a reserva nunca expira. Coordenação e Defesa Civil não cancelam reservas alheias (`cancelar_reserva` é só do dono). Correção sugerida: expiração da reserva, limite por usuário e cancelamento pela coordenação.
- [x] **Vazamento de dado pessoal (RNF-01) (corrigido na mesma migração).** `handle_new_user` usa o início do e-mail como `nome`, e `criar_local` copia a primeira palavra para `locais.autor_nome`, legível por anônimos. Correção sugerida: pedir o nome no cadastro e não derivar do e-mail.
- [x] **Seed com selo oficial em dado fictício (corrigido: seed, dados existentes e constraint).** O local simulado "Ginásio Municipal" tem `selo = 'defesa_civil'`. Contraria o princípio 9 de `docs/AGENTS_HACKAPEL.md`. Correção sugerida: `selo = 'informado'` no seed.
- [x] **`foto_path` não é validado (corrigido)** em `criar_local`: aceita qualquer texto, inclusive o caminho de outro usuário. Exigir o prefixo `<uid>/`, como a política de upload.
- [x] **Testes fora do CI (corrigido: `npm run test:db`, no CI).** O `ci.yml` não executa `p0.sql`. Faltam também os casos de B1 e B2, concorrência e expiração.

## Melhorias opcionais

- [ ] Mensagens de erro técnicas de constraint em `criar_local`/`criar_necessidade` (tipo inválido, nome curto, item nulo).
- [ ] `criar_necessidade` não checa `bloqueado_de_criar`.
- [ ] `locais.criado_por` legível por anônimos permite ligar locais do mesmo autor; avaliar expor só `autor_nome`.
- [ ] `ALTER DEFAULT PRIVILEGES` para que tabelas futuras não nasçam com escrita para `anon`/`authenticated`.
- [ ] Bucket de fotos é público e pode mostrar pessoas; deixar explícito para a Defesa Civil (Q4 em `REQUIREMENTS.md`).
- [ ] Não há fluxo para um informante virar "verificado"; hoje só a Defesa Civil promove, manualmente (coerente com a DEC-04, mas limitado para a demonstração).

## O que está certo

- DEC-04: nenhum CPF guardado.
- Toda escrita por RPC com `security definer`, `search_path = ''` e `revoke` nas tabelas.
- `FOR UPDATE` na ordem certa (sem risco de deadlock) e `check (reservado + entregue <= meta)` no banco.
- Helpers e auditoria no schema `private`, que não está exposto na API (`config.jsonc`).
- RF-08 na RLS, com teste para anônimo, cidadão e Defesa Civil.

## Justificativa

O núcleo é sólido. Os bloqueadores são lacunas de autorização no ponto central da proposta (a Defesa Civil mantém o controle). Ambos se corrigem com uma migração nova e testes, depois de nova rodada contra o banco.
