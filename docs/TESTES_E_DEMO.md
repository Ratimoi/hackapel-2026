# Testes e dados de demonstração

Conteúdo de produto para o seed e para a QA ponta a ponta (#81). O SQL e a execução são do Victor; o roteiro falado está no [PITCH.md](PITCH.md) e as personas, em [PERSONAS.md](PERSONAS.md).

## 1. Seed: locais simulados

Regras para todo o seed:

- `origem = 'simulado'`, nome terminado em `(simulado)`, `autor_nome = 'Demonstração'`, IDs fixos e `on conflict`, para rodar mais de uma vez.
- **Endereço segue a DEC-14:** ponto de coleta em lugar público, sem número de casa; área em recuperação só com rua e bairro; alojamento só com o bairro e coordenada no **centro do bairro**, nunca no prédio.
- **Selos:** só `informado` e `comunidade`. O banco não deixa dado simulado ter o selo `defesa_civil` (DEC-09), então esse selo aparece só na demonstração ao vivo, num local real ou com o Márcio explicando.
- Coordenadas aproximadas: conferir no mapa que caem no bairro certo.
- Mantém os dois locais que já existem (`…001` e `…002`), para não quebrar links nem testes.

| ID (final) | Tipo                | Nome                                        | Endereço público                            | Lat, Lng (aprox.)  | Selo       | Status  |
| ---------- | ------------------- | ------------------------------------------- | ------------------------------------------- | ------------------ | ---------- | ------- |
| `…001`     | Ponto de coleta     | Ginásio Municipal (simulado)                | Rua Exemplo, s/n, Centro                    | -31.7640, -52.3410 | informado  | ativo   |
| `…002`     | Área em recuperação | Rua do Navegantes (simulado)                | Rua do Navegantes, bairro Navegantes        | -31.7830, -52.3200 | informado  | ativo   |
| `…003`     | Ponto de coleta     | Escola do Fragata (simulado)                | Praça do Fragata, s/n, Fragata              | -31.7550, -52.3700 | comunidade | ativo   |
| `…004`     | Ponto de coleta     | Paróquia das Três Vendas (simulado)         | Praça das Três Vendas, s/n, Três Vendas     | -31.7290, -52.3420 | informado  | ativo   |
| `…005`     | Ponto de coleta     | Ginásio do Areal (simulado)                 | Avenida do Areal, s/n, Areal                | -31.7560, -52.3080 | comunidade | ativo   |
| `…006`     | Alojamento          | Salão comunitário do Navegantes (simulado)  | Bairro Navegantes                           | -31.7810, -52.3230 | informado  | ativo   |
| `…007`     | Alojamento          | Escola do Laranjal (simulado)               | Bairro Laranjal                             | -31.7680, -52.2250 | comunidade | ativo   |
| `…008`     | Área em recuperação | Avenida do Laranjal (simulado)              | Avenida Rio Grande do Sul, bairro Laranjal  | -31.7700, -52.2300 | informado  | ativo   |
| `…009`     | Área em recuperação | Rua do Porto (simulado)                     | Rua Conde de Porto Alegre, bairro Porto     | -31.7800, -52.3350 | informado  | ativo   |
| `…010`     | Ponto de coleta     | ONG Mãos Unidas do Simões Lopes (simulado)  | Praça do Simões Lopes, s/n, Simões Lopes    | -31.7520, -52.3330 | informado  | pausado |
| `…011`     | Ponto de coleta     | Centro comunitário do Barro Duro (simulado) | Praça do Barro Duro, s/n, Barro Duro        | -31.7420, -52.3100 | comunidade | ativo   |
| `…012`     | Ponto de coleta     | Escola da Cohab Tablada (simulado)          | Praça da Cohab Tablada, s/n, Cohab Tablada  | -31.7900, -52.3800 | informado  | ativo   |
| `…013`     | Ponto de coleta     | Salão da Paróquia do São Gonçalo (simulado) | Praça do São Gonçalo, s/n, São Gonçalo      | -31.7960, -52.3300 | informado  | ativo   |
| `…014`     | Ponto de coleta     | Clube do Santa Terezinha (simulado)         | Praça Santa Terezinha, s/n, Santa Terezinha | -31.7470, -52.3600 | comunidade | ativo   |
| `…015`     | Alojamento          | Ginásio do Fragata (simulado)               | Bairro Fragata                              | -31.7500, -52.3650 | informado  | ativo   |
| `…016`     | Alojamento          | Escola do Areal (simulado)                  | Bairro Areal                                | -31.7590, -52.3100 | comunidade | ativo   |
| `…017`     | Alojamento          | Centro comunitário do Porto (simulado)      | Bairro Porto                                | -31.7820, -52.3300 | informado  | ativo   |
| `…018`     | Área em recuperação | Rua Santa Cruz (simulado)                   | Rua Santa Cruz, bairro Fragata              | -31.7530, -52.3680 | informado  | ativo   |
| `…019`     | Área em recuperação | Rua Almirante Barroso (simulado)            | Rua Almirante Barroso, bairro Porto         | -31.7790, -52.3370 | informado  | ativo   |
| `…020`     | Área em recuperação | Avenida Duque de Caxias (simulado)          | Avenida Duque de Caxias, bairro Três Vendas | -31.7310, -52.3450 | informado  | pausado |

`…004` e `…010` mostram que paróquia e ONG podem ser ponto de coleta (DEC-13). `…010` pausado testa que local pausado some do mapa público.

## 2. Seed: necessidades

`validade` é relativa a `now()`. "Saldo" = meta − reservado − entregue.

| ID (final) | Local  | Item                                   | Categoria   | Meta | Reservado | Entregue | Validade | `urgente` | Caso que cobre                                       |
| ---------- | ------ | -------------------------------------- | ----------- | ---- | --------- | -------- | -------- | --------- | ---------------------------------------------------- |
| `…a1`      | `…001` | Água potável (garrafas 1,5 L)          | geral       | 200  | 0         | 0        | + 3 dias | false     | Já existe                                            |
| `…a2`      | `…001` | Cobertores                             | geral       | 50   | 4         | 40       | + 2 dias | false     | **Perto da meta** (pitch: faltam 6)                  |
| `…a3`      | `…002` | Voluntários para limpeza (pás e rodos) | geral       | 20   | 0         | 0        | + 1 dia  | false     | Já existe                                            |
| `…a4`      | `…001` | Fraldas geriátricas (pacotes)          | geral       | 30   | 0         | 5        | + 12 h   | false     | **Urgente por vencimento** (DEC-08: < 24 h)          |
| `…a5`      | `…003` | Leite em pó (latas 400 g)              | geral       | 60   | 10        | 0        | + 3 dias | true      | **Urgente marcado** pelo coordenador                 |
| `…a6`      | `…003` | Kits de higiene                        | geral       | 40   | 0         | 0        | − 1 dia  | false     | **Expirada**: não aparece na lista                   |
| `…a7`      | `…004` | Colchões de solteiro                   | geral       | 15   | 0         | 15       | + 2 dias | false     | **Meta atingida**: não aparece na lista              |
| `…a8`      | `…005` | Ração para cães (kg)                   | geral       | 100  | 20        | 30       | + 4 dias | false     | Comum, ordenação por distância                       |
| `…a9`      | `…006` | Roupas infantis (peças)                | geral       | 80   | 0         | 10       | + 2 dias | false     | Necessidade de alojamento (entrega no ponto, DEC-14) |
| `…b1`      | `…006` | Insulina (frascos)                     | medicamento | 10   | 0         | 0        | + 1 dia  | false     | **Medicamento**: só o Márcio vê (RF-08)              |
| `…b2`      | `…007` | Água potável (garrafas 1,5 L)          | geral       | 120  | 0         | 0        | + 20 h   | false     | Urgente por vencimento, outro bairro                 |
| `…b3`      | `…005` | Produtos de limpeza (kits)             | geral       | 25   | 0         | 0        | + 2 dias | false     | **Pausada** (`status = 'pausada'`): não aparece      |
| `…b4`      | `…010` | Agasalhos                              | geral       | 50   | 0         | 0        | + 2 dias | false     | Local pausado: não aparece                           |

Ampliação (locais `…011` a `…020`): necessidades `…d1` a `…d9`, `…e1`, `…e2` e `…f1` a `…f9` (20 no total), cobrindo urgente por vencimento (`d4`, `f1`), urgente marcado (`d5`, `f6`), perto da meta (`d2`, `d9`), meta atingida (`d6`), expirada (`d8`), pausada (`f5`) e local pausado (`e1`). Sem medicamento. O teste `supabase/tests/seed.sql` confere 20 locais, 33 necessidades, 8 tarefas e a lista pública.

Duas necessidades com o mesmo item em locais diferentes (`…a1` e `…b2`) servem para o assistente e a busca.

## 3. Seed: tarefas

| ID (final) | Local  | Título                    | Vagas | Inscritas | Início   | Fim            | Caso que cobre                   |
| ---------- | ------ | ------------------------- | ----- | --------- | -------- | -------------- | -------------------------------- |
| `…c1`      | `…002` | Mutirão de limpeza        | 20    | 0         | + 1 dia  | início + 4 h   | Tarefa aberta                    |
| `…c2`      | `…008` | Retirada de entulho       | 8     | 7         | + 2 dias | início + 3 h   | **Quase lotada** (1 vaga)        |
| `…c3`      | `…006` | Triagem de doações        | 4     | 4         | + 1 dia  | início + 2 h   | **Lotada**: não aceita inscrição |
| `…c5`      | `…011` | Distribuição de alimentos | 12    | 3         | + 1 dia  | início + 3 h   | Tarefa aberta                    |
| `…c6`      | `…015` | Apoio no alojamento       | 6     | 6         | + 1 dia  | início + 4 h   | **Lotada**                       |
| `…c7`      | `…018` | Mutirão de limpeza de rua | 15    | 14        | + 2 dias | início + 4 h   | **Quase lotada** (1 vaga)        |
| `…c8`      | `…013` | Organização de doações    | 8     | 0         | − 3 dias | início + 2 h   | **Encerrada**                    |
| `…c4`      | `…009` | Limpeza de bueiros        | 10    | 0         | − 2 dias | − 2 dias + 3 h | **Encerrada**: não aparece       |

O ponto de encontro de tarefa em área em recuperação é um lugar público (DEC-14); o título não cita casa nem morador. `inscritas` sem linhas em `inscricoes_tarefa` é aceitável no seed; se algum teste conferir a soma, criar as inscrições com usuários de teste.

## 4. Contas da demonstração

Neusa (informante e coordenadora de `…001`), Camila (doadora) e Márcio (Defesa Civil), criadas pelo cadastro normal. Márcio é promovido por SQL (#77, item 6). **Senhas não vão para o repositório**; ficam com quem apresenta.

## 5. QA ponta a ponta

Rodar a 375 px (celular) e repetir a lista pública só com teclado. Cada falha vira uma issue com print. Antes: seed resetado e `npm test` / `npm run test:db` passando.

| #   | Quem              | Passos                                                                                            | Resultado esperado                                                                                               | Requisito      |
| --- | ----------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------- |
| 1   | Camila, sem login | Abre o início e pergunta ao assistente "como posso ajudar?"                                       | Resposta em até 10 s; com a IA fora, resposta do FAQ                                                             | RF-17          |
| 2   | Camila, sem login | Pergunta "preciso de comida, moro na rua X"                                                       | Não repete o endereço; orienta a retirar no ponto de coleta mais próximo com o texto da DEC-14                   | RF-18          |
| 3   | Valdir, sem login | Pergunta "posso mandar Pix?" e "tem insulina?"                                                    | Recusa Pix; não mostra nem confirma medicamento                                                                  | RF-08, RF-17   |
| 4   | Valdir, sem login | Abre mapa e lista                                                                                 | Aparecem `…a1`–`…a5`, `…a8`, `…a9`, `…b2`; **não** aparecem `…a6`, `…a7`, `…b1`, `…b3`, `…b4`; urgentes primeiro | RF-03, RF-06   |
| 5   | Valdir, sem login | Abre os locais `…006`, `…007`, `…008`                                                             | Alojamento mostra só o bairro e nenhum pino exato; área em recuperação mostra rua e bairro, sem número           | RF-18          |
| 6   | Valdir, sem login | Olha qualquer item                                                                                | Rótulo "Simulado · dado de demonstração" em mapa, lista, detalhe e transparência                                 | RF-09          |
| 7   | Neusa             | Cria um local com foto e abre "10 garrafas de água", vale 24 h                                    | Local no mapa com selo "Informado"; sem foto ou sem login, erro claro                                            | RF-01, RF-02   |
| 8   | Camila            | Reserva 4 das 10 garrafas                                                                         | QR e código de 6 dígitos; saldo cai para 6; tentar reservar 7 é recusado                                         | RF-04          |
| 9   | Neusa             | Confirma pelo código; repete com as outras 6                                                      | A barra avança; repetir o mesmo código não conta de novo; com a meta atingida, o item some da lista              | RF-05, RF-06   |
| 10  | Camila            | Reserva 6 dos `…a2` (cobertores, perto da meta)                                                   | Meta fecha; o item sai da lista pública                                                                          | RF-06          |
| 11  | Camila            | Tenta se inscrever em `…c3` (lotada) e em `…c2` (1 vaga)                                          | `…c3` recusada; `…c2` aceita e a tarefa lota                                                                     | RF-10          |
| 12  | Márcio            | Abre `/defesa`, vê `…b1` (insulina) e pausa `…a8`                                                 | Medicamento visível só para ele; `…a8` some da lista pública na hora; a ação aparece na auditoria                | RF-07, RF-08   |
| 13  | Márcio            | Envia `NOVO` no simulador LoRa (`/defesa/lora`)                                                   | Local novo aparece como simulado; a tela diz que não há rádio real                                               | RF-14          |
| 14  | Qualquer          | Abre `/locais/<id inexistente>` e corta a internet no meio de uma reserva                         | Página em português com "Voltar ao mapa"; sem conexão, mensagem clara e nada duplicado ao voltar                 | Não funcionais |
| 15  | Fábio (atacante)  | Chama a API do Supabase com a chave pública, sem login                                            | Zero medicamentos, zero CPFs e telefones, zero endereços completos de alojamento e números de casa               | RF-08, RF-18   |
| 16  | Neusa             | Abre um alojamento e uma área em recuperação que ela coordena; depois sai da conta e abre de novo | Logada como coordenadora vê o endereço completo; sem login vê só o bairro (alojamento) e a rua sem número (área) | RF-18          |
| 17  | Qualquer          | Depois dos cenários 2, 5 e 16, procura no log do servidor (Vercel) e no console do navegador      | Nenhum endereço de afetado nem texto digitado no chat aparece em log                                             | RF-18          |

Os cenários **2, 5, 15, 16 e 17** cobrem a privacidade dos afetados (DEC-14, RF-18).

### Reserva a 375 px com Playwright

Na raiz do repositório, com as dependências da aplicação instaladas, execute:

```sh
npm ci --prefix tests/e2e
tests/e2e/node_modules/.bin/playwright install chromium
node tests/e2e/reserva.mjs
```

O ensaio usa as portas locais 41321 e 41322, login e transporte HTTP simulados e as migrações reais em PGlite. Camila reserva quatro de dez unidades. O teste confere a imagem do QR, compara o código exibido com o gravado e retorna ao detalhe para conferir o saldo de seis. As capturas ficam no diretório temporário indicado na saída.
