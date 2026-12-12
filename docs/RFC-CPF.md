# RFC — CPF do informante (DEC-04, tarefa 1.9)

Status: **proposta para revisão de segurança**. Nenhuma migration foi escrita nem aplicada; o SQL abaixo é rascunho. Depois da aprovação, ele vira `supabase/migrations/…_cpf.sql` com testes em `p0.sql`.

## Objetivo

Guardar nome, CPF e telefone de informantes para responsabilizar quem informa errado (premissa da Defesa Civil), sem que doadores, anônimos ou páginas públicas jamais os leiam.

## Decisões propostas

1. **Schema `private`, não `public`.** O PostgREST só expõe `public`; uma tabela em `private` não tem rota REST mesmo se um `GRANT` ou uma RLS for configurado errado no futuro. Acesso só por RPC `security definer`. Isso é mais forte que "RLS em tabela pública" e atende a DEC-04 ("legível apenas pelo próprio usuário e pela Defesa Civil").
2. **Nunca em `profiles` nem em `auth.users.raw_user_meta_data`.** `profiles` é lida por `select *` e o metadata vai dentro do JWT do usuário.
3. **O próprio usuário vê só CPF mascarado** (`***.456.789-**`); o completo só a Defesa Civil, por RPC que **registra cada leitura** na `auditoria` (ator, alvo, motivo; sem o CPF no `detalhe`).
4. **Unicidade e duplicidade por HMAC**, não por hash simples: CPF tem ~10⁹ valores e SHA-256 puro é reversível por força bruta. O `pepper` fica no Supabase Vault, fora do repositório.
5. **Validação no servidor:** dígitos verificadores do CPF e normalização (só números) dentro da função; mensagens de erro nunca repetem o valor.
6. **Verificação sem fila:** o cadastro grava os dados e marca `verificacao = 'pendente'`; o papel continua `cidadao` até a Defesa Civil olhar e chamar `definir_papel`. Resolve a pendência "não há fluxo para virar verificado" sem aprovar cada local (DEC-01).
7. **LGPD:** consentimento explícito e finalidade na tela de cadastro; RPC `excluir_meus_dados`; `on delete cascade` com `auth.users`; retenção proposta de 180 dias após o evento (a confirmar com a Defesa Civil).

## Rascunho

```sql
create table private.informantes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nome_completo text not null check (char_length(btrim(nome_completo)) between 5 and 120),
  cpf text not null check (cpf ~ '^[0-9]{11}$'),
  cpf_hmac bytea not null unique,              -- hmac(cpf, pepper, 'sha256')
  telefone text not null check (telefone ~ '^[0-9]{10,11}$'),
  consentimento_em timestamptz not null default now(),
  verificacao text not null default 'pendente'
    check (verificacao in ('pendente', 'verificado', 'recusado')),
  criado_em timestamptz not null default now()
);
alter table private.informantes enable row level security;  -- sem policy: ninguém lê direto
revoke all on private.informantes from public, anon, authenticated;

-- RPCs (security definer, search_path vazio, EXECUTE só para authenticated):
--   cadastrar_informante(p_nome, p_cpf, p_telefone, p_consentimento boolean)
--   meu_cadastro()                    -> nome, cpf mascarado, telefone, verificacao
--   listar_informantes_pendentes()    -> só DC; sem CPF
--   ver_cpf_informante(p_user, p_motivo) -> só DC; grava auditoria
--   excluir_meus_dados()
```

## O que o revisor precisa responder

| #   | Pergunta                                                                                                                    |
| --- | --------------------------------------------------------------------------------------------------------------------------- |
| S1  | Basta schema `private` + RPC, ou exigimos também cifrar o CPF em repouso (Vault/pgsodium) além do HMAC?                     |
| S2  | A Defesa Civil pode ver o CPF de qualquer informante ou só dos pendentes/denunciados? (hoje: qualquer um, sempre auditado)  |
| S3  | Telefone do informante deve aparecer ao coordenador de outro local, ou só à Defesa Civil? (proposta: só DC)                 |
| S4  | Prazo de retenção e quem aprova a exclusão (Q4/Q6 do PROJETO.md).                                                           |
| S5  | Rate limit na `ver_cpf_informante` para conter uma conta DC comprometida (proposta: 30 leituras/hora, alerta na auditoria). |
| S6  | O backup/PITR do Supabase guarda o CPF; aceitável para o prazo da demonstração?                                             |

## Riscos tratados

- Vazamento por `select *` ou por política mal escrita → tabela fora de `public`, sem política.
- Vazamento por logs → funções não incluem CPF em mensagens de erro nem em `auditoria.detalhe`.
- Conta DC comprometida → toda leitura auditada, limite de taxa (S5), `service_role` nunca no cliente.
- Brute force de CPF a partir do hash → HMAC com pepper no Vault.
