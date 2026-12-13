# Testes e dados de demonstração

Conteúdo de produto para o seed e para a QA ponta a ponta (#81). O SQL e a execução são do Victor; o roteiro falado está no [PITCH.md](PITCH.md) e as personas, em [PERSONAS.md](PERSONAS.md).

## 1. Seed: locais simulados

Regras para todo o seed:

- `origem = 'simulado'`, nome terminado em `(simulado)`, `autor_nome = 'Demonstração'`, IDs fixos e `on conflict`, para rodar mais de uma vez.
- **Endereço segue a DEC-14:** ponto de coleta em lugar público, sem número de casa; área em recuperação só com rua e bairro; alojamento só com o bairro e coordenada no **centro do bairro**, nunca no prédio.
- **Selos:** só `informado` e `comunidade`. O banco não deixa dado simulado ter o selo `defesa_civil` (DEC-09), então esse selo aparece só na demonstração ao vivo, num local real ou com o Márcio explicando.
- Coordenadas aproximadas: conferir no mapa que caem no bairro certo.
- O seed foi refeito do zero em 13/12/2026: IDs novos (`10000000-…` locais, `20000000-…` necessidades, `30000000-…` tarefas), 12 locais, 22 necessidades e 6 tarefas.

| ID (final) | Tipo                | Nome                                          | Endereço público                         | Lat, Lng (aprox.)  | Selo       | Status  |
| ---------- | ------------------- | --------------------------------------------- | ---------------------------------------- | ------------------ | ---------- | ------- |
| `…001`     | Ponto de coleta     | Quadra do Colégio Pelotense (simulado)        | Rua Félix da Cunha, s/n, Centro          | -31.7685, -52.3425 | informado  | ativo   |
| `…002`     | Ponto de coleta     | Salão da Igreja do Fragata (simulado)         | Praça do Fragata, s/n, Fragata           | -31.7545, -52.3690 | comunidade | ativo   |
| `…003`     | Ponto de coleta     | Associação de Moradores do Areal (simulado)   | Avenida do Areal, s/n, Areal             | -31.7570, -52.3090 | informado  | ativo   |
| `…004`     | Ponto de coleta     | Centro Comunitário das Três Vendas (simulado) | Praça das Três Vendas, s/n, Três Vendas  | -31.7300, -52.3440 | comunidade | ativo   |
| `…005`     | Ponto de coleta     | Clube Social do Simões Lopes (simulado)       | Praça do Simões Lopes, s/n, Simões Lopes | -31.7510, -52.3320 | informado  | pausado |
| `…006`     | Alojamento          | Escola Municipal do Laranjal (simulado)       | Bairro Laranjal                          | -31.7690, -52.2260 | informado  | ativo   |
| `…007`     | Alojamento          | Ginásio do Navegantes (simulado)              | Bairro Navegantes                        | -31.7800, -52.3210 | comunidade | ativo   |
| `…008`     | Alojamento          | Salão Paroquial do Porto (simulado)           | Bairro Porto                             | -31.7825, -52.3310 | informado  | ativo   |
| `…009`     | Área em recuperação | Rua Gonçalves Chaves (simulado)               | Rua Gonçalves Chaves, Centro             | -31.7650, -52.3400 | informado  | ativo   |
| `…010`     | Área em recuperação | Beco do Navegantes (simulado)                 | Beco do Navegantes, bairro Navegantes    | -31.7840, -52.3190 | informado  | ativo   |
| `…011`     | Área em recuperação | Estrada do Laranjal (simulado)                | Estrada do Laranjal, bairro Laranjal     | -31.7720, -52.2330 | informado  | ativo   |
| `…012`     | Área em recuperação | Rua Santos Dumont (simulado)                  | Rua Santos Dumont, bairro Areal          | -31.7600, -52.3050 | informado  | pausado |

`…004` e `…005` mostram que centro comunitário e clube podem ser ponto de coleta (DEC-13). `…005` e `…012` pausados testam que local pausado some do mapa público.

## 2. Seed: necessidades

`validade` é relativa a `now()`. "Saldo" = meta − reservado − entregue.

| ID (final) | Local  | Item                          | Categoria   | Meta | Reservado | Entregue | Validade | `urgente` | Caso que cobre                                       |
| ---------- | ------ | ----------------------------- | ----------- | ---- | --------- | -------- | -------- | --------- | ---------------------------------------------------- |
| `…01`      | `…001` | Água potável (garrafas 1,5 L) | geral       | 180  | 0         | 0        | + 3 dias | false     | Comum, abastece o ponto                              |
| `…02`      | `…001` | Cobertores                    | geral       | 60   | 5         | 40       | + 2 dias | false     | **Perto da meta** (pitch: faltam 15)                 |
| `…03`      | `…001` | Alimentos não perecíveis (kg) | geral       | 250  | 0         | 80       | + 3 dias | false     | Meta parcialmente entregue                           |
| `…04`      | `…002` | Fraldas infantis (pacotes)    | geral       | 70   | 0         | 0        | + 10 h   | false     | **Urgente por vencimento** (DEC-08: < 24 h)          |
| `…05`      | `…002` | Leite em pó (latas 400 g)     | geral       | 50   | 8         | 0        | + 3 dias | true      | **Urgente marcado** pelo coordenador                 |
| `…06`      | `…002` | Kits de higiene               | geral       | 40   | 0         | 40       | + 2 dias | false     | **Meta atingida**: não aparece na lista              |
| `…07`      | `…003` | Ração para cães e gatos (kg)  | geral       | 120  | 20        | 30       | + 4 dias | false     | Comum, ordenação por distância                       |
| `…08`      | `…003` | Botas de borracha (pares)     | geral       | 35   | 0         | 0        | − 1 dia  | false     | **Expirada**: não aparece na lista                   |
| `…09`      | `…004` | Colchões de solteiro          | geral       | 25   | 0         | 10       | + 2 dias | false     | Comum, perto da meta de entrega                      |
| `…10`      | `…004` | Lanternas e pilhas (kits)     | geral       | 20   | 0         | 0        | + 2 dias | false     | Comum                                                |
| `…11`      | `…005` | Agasalhos                     | geral       | 50   | 0         | 0        | + 2 dias | false     | Local pausado: não aparece                           |
| `…12`      | `…006` | Água potável (garrafas 1,5 L) | geral       | 150  | 0         | 0        | + 20 h   | false     | Urgente por vencimento, outro bairro                 |
| `…13`      | `…006` | Insulina (frascos)            | medicamento | 8    | 0         | 0        | + 1 dia  | false     | **Medicamento**: só a Defesa Civil vê (RF-08)        |
| `…14`      | `…006` | Roupas infantis (peças)       | geral       | 90   | 0         | 15       | + 2 dias | false     | Necessidade de alojamento (entrega no ponto, DEC-14) |
| `…15`      | `…007` | Colchões de solteiro          | geral       | 40   | 0         | 5        | + 3 dias | false     | Comum, alojamento                                    |
| `…16`      | `…007` | Cobertores                    | geral       | 50   | 0         | 0        | + 2 dias | false     | **Pausada** (`status = 'pausada'`): não aparece      |
| `…17`      | `…007` | Alimentos para bebês (potes)  | geral       | 45   | 0         | 0        | + 2 dias | true      | **Urgente marcado**, alojamento                      |
| `…18`      | `…008` | Kits de higiene               | geral       | 60   | 0         | 0        | + 3 dias | false     | Comum, alojamento                                    |
| `…19`      | `…009` | Pás e rodos (unidades)        | geral       | 30   | 0         | 0        | + 2 dias | false     | Área em recuperação                                  |
| `…20`      | `…010` | Luvas e máscaras (caixas)     | geral       | 25   | 0         | 0        | + 36 h   | false     | Vence em 36 h: ainda não é urgente por vencimento    |
| `…21`      | `…011` | Sacos de lixo (rolos)         | geral       | 50   | 0         | 0        | + 2 dias | false     | Área em recuperação                                  |
| `…22`      | `…012` | Produtos de limpeza (kits)    | geral       | 30   | 0         | 0        | + 2 dias | false     | Local pausado: não aparece                           |

O teste `supabase/tests/seed.sql` confere 12 locais, 22 necessidades, 6 tarefas e a lista pública (16 pedidos visíveis: `01`–`05`, `07`, `09`, `10`, `12`, `14`, `15`, `17`–`21`).

Duas necessidades com o mesmo item em locais diferentes (`…01` e `…12`, água potável) servem para o assistente e a busca.

## 3. Seed: tarefas

| ID (final) | Local  | Título                       | Vagas | Inscritas | Início   | Fim            | Caso que cobre                   |
| ---------- | ------ | ---------------------------- | ----- | --------- | -------- | -------------- | -------------------------------- |
| `…01`      | `…009` | Mutirão de limpeza do Centro | 20    | 0         | + 1 dia  | início + 4 h   | Tarefa aberta                    |
| `…02`      | `…010` | Retirada de entulho          | 8     | 7         | + 2 dias | início + 3 h   | **Quase lotada** (1 vaga)        |
| `…03`      | `…008` | Triagem de doações           | 4     | 4         | + 1 dia  | início + 2 h   | **Lotada**: não aceita inscrição |
| `…04`      | `…011` | Limpeza de valas             | 10    | 0         | − 2 dias | − 2 dias + 3 h | **Encerrada**: não aparece       |
| `…05`      | `…007` | Apoio no alojamento          | 6     | 2         | + 1 dia  | início + 4 h   | Tarefa aberta                    |
| `…06`      | `…001` | Distribuição de alimentos    | 12    | 3         | + 1 dia  | início + 3 h   | Tarefa aberta                    |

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
| 17  | Qualquer          | Depois dos cenários 2, 5 e 16, procura no log do servidor (Render) e no console do navegador      | Nenhum endereço de afetado nem texto digitado no chat aparece em log                                             | RF-18          |

Os cenários **2, 5, 15, 16 e 17** cobrem a privacidade dos afetados (DEC-14, RF-18).

### Reserva a 375 px com Playwright

Na raiz do repositório, com as dependências da aplicação instaladas, execute:

```sh
npm ci --prefix tests/e2e
tests/e2e/node_modules/.bin/playwright install chromium
node tests/e2e/reserva.mjs
```

O ensaio usa as portas locais 41321 e 41322, login e transporte HTTP simulados e as migrações reais em PGlite. Camila reserva quatro de dez unidades. O teste confere a imagem do QR, compara o código exibido com o gravado e retorna ao detalhe para conferir o saldo de seis. As capturas ficam no diretório temporário indicado na saída.
