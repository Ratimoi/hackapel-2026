# Requisitos — Hub de ajuda (Pelotas Resiliente)

Derivado de [PROPOSTA.md](PROPOSTA.md) (fonte do conceito). Este documento só acrescenta **prioridade e critérios de aceitação verificáveis**; em caso de conflito sobre o conceito, vale a proposta; mudanças de rumo entram em §Decisões abaixo.

Status: **rascunho** (decisão final: equipe humana).

## 1. Problema e público

Hoje a informação que sai da Defesa Civil para quem quer ajudar é um post que continua circulando depois que a necessidade acaba, não diz quanto falta e manda gente ao lugar errado.

| Perfil                | Necessidade principal                                              |
| --------------------- | ------------------------------------------------------------------ |
| Quem quer ajudar      | Saber onde ir, o que levar e quanto ainda falta                    |
| Informante verificado | Registrar um local e suas necessidades, mesmo sem internet         |
| Coordenador do local  | Receber doações, confirmar entregas, dizer "já temos o suficiente" |
| Defesa Civil          | Ver tudo, agir sobre qualquer item sem fila de aprovação           |

## 2. Prioridades

### P0 — precisa funcionar na demonstração

| ID    | Requisito                                                                                                                            |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------ |
| RF-01 | Informante verificado cria um **local de ajuda** (tipo, endereço ou coordenada, foto).                                               |
| RF-02 | Coordenador abre uma **necessidade** com item, quantidade-meta e validade.                                                           |
| RF-03 | Cidadão vê no mapa e na lista o que falta, com barra de progresso e selo de confiança do local.                                      |
| RF-04 | Cidadão **reserva** parte de uma necessidade e recebe QR e código de 6 dígitos, com endereço.                                        |
| RF-05 | Coordenador **confirma a entrega** por QR ou código; a meta avança.                                                                  |
| RF-06 | A necessidade sai da lista pública ao atingir a meta, ao expirar ou ao ser pausada ("já temos o suficiente").                        |
| RF-07 | Defesa Civil vê todos os locais e **pausa, edita ou remove** qualquer local, necessidade ou tarefa, sem aprovação prévia dos demais. |
| RF-08 | Necessidade de **medicamento** nunca aparece na lista pública nem para doadores; só a Defesa Civil a vê.                             |
| RF-09 | Todo dado exibido indica se é **real, simulado ou pendente de validação**; dados de demonstração são marcados como simulados.        |

### P1 — se o P0 estiver estável

| ID    | Requisito                                                                                                                  |
| ----- | -------------------------------------------------------------------------------------------------------------------------- |
| RF-10 | Tarefas de voluntariado com vagas, reserva e check-in por QR; fecham ao lotar ou ao passar o horário.                      |
| RF-11 | Selos de confiança: Informado, Confirmado pela comunidade, Confirmado pela Defesa Civil.                                   |
| RF-12 | Painel público de transparência (arrecadado e entregue por local, horas), sem dados pessoais.                              |
| RF-13 | **Modo offline do PWA**: criar local, reservar e confirmar entregas sem internet, com fila e sincronização.                |
| RF-14 | **Simulador LoRa**: mensagens `NOVO`, `NEC`, `TAREFA`, `OK` criam e alteram locais pela API.                               |
| RF-15 | IA de **apoio à Defesa Civil**: sinaliza locais duplicados e pedidos fora do padrão, com explicação e fallback por regras. |
| RF-16 | Entrada avulsa e entrega "não confirmada", confirmada depois em lote.                                                      |

### P2 — somente com folga

Hardware real (Meshtastic/ESP32), assistente por linguagem natural, estimativa de metas por IA, certificado de horas, pré-cadastro de voluntários, mapa de apoio à decisão com dados do kit, kit de 72 horas, integração com a COINPEL.

### Fora do escopo

Doação em dinheiro/Pix, organização de mensagens do WhatsApp, cadastro prévio de alojamentos, aprovação manual de cada pedido, acionamento de sirenes, medicamentos para voluntários e doadores, previsão do tempo, gamificação.

## 3. Critérios de aceitação (P0)

Cada critério deve ser executado, não presumido, antes de marcar o requisito como concluído.

| Req   | Critério                                                                                                                                                                                     |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-01 | Dado um informante autenticado, ao enviar tipo, localização e foto, o local aparece no mapa com autor e selo "Informado". Sem foto ou sem login, a criação é rejeitada com mensagem de erro. |
| RF-02 | Necessidade exige item, meta > 0 e validade futura. Valores inválidos são rejeitados.                                                                                                        |
| RF-03 | A lista mostra apenas necessidades ativas (não expiradas, não pausadas, meta não atingida), ordenadas por urgência e depois por distância quando houver localização.                         |
| RF-04 | Reservar mais que o saldo (meta − reservado − entregue) é rejeitado, inclusive com duas reservas concorrentes. Cada reserva gera QR e código únicos.                                         |
| RF-05 | Escanear ou digitar um código válido confirma a reserva uma única vez. Reutilizar o mesmo código não aumenta a meta. Só o coordenador do local confirma.                                     |
| RF-06 | Ao atingir a meta, expirar ou pausar, o item some da lista pública sem ação manual (exceto a pausa). O saldo exibido nunca é negativo.                                                       |
| RF-07 | Perfil Defesa Civil altera ou remove qualquer item; as ações ficam registradas (quem, quando, o quê). Um informante que teve locais removidos perde a permissão de criar.                    |
| RF-08 | Teste de acesso: anônimo e doador autenticado não recebem necessidades de medicamento por nenhuma rota (lista, detalhe, busca, API). Isso é imposto por RLS, não só pela interface.          |
| RF-09 | Nenhuma tela da demonstração apresenta dado simulado sem o rótulo "simulado"; dados de origem real citam a fonte e a data.                                                                   |

### 3.1 Situação do P0 (auditoria de 2026-12-12, `main` em `a6ee61e`)

Leitura do código, das migrations e de `supabase/tests/p0.sql`. "Coberto" quer dizer que existe implementação e teste; **nenhum requisito está concluído** até o critério acima ser executado no banco remoto e na interface.

| Req   | Situação    | Evidência                                                               | Lacuna                                                                                                                        |
| ----- | ----------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| RF-01 | Coberto     | `criar_local` exige foto, login e papel; selo inicial `informado`       | —                                                                                                                             |
| RF-02 | Coberto     | `criar_necessidade` rejeita meta ≤ 0 e validade passada                 | Não checa `bloqueado_de_criar` (ver pendências)                                                                               |
| RF-03 | **Parcial** | RLS só entrega ativas; itens de cada local ordenados por validade       | Lista de locais ordenada por criação, não por urgência; **ordenação por distância não existe**                                |
| RF-04 | Coberto     | `reservar` com `for update`, código de 6 dígitos único, limite de 5     | Concorrência garantida pelo bloqueio, mas o teste é sequencial                                                                |
| RF-05 | Coberto     | `confirmar_entrega` só pelo coordenador; reuso do código não soma       | —                                                                                                                             |
| RF-06 | Coberto     | RLS esconde atendida, expirada e pausada; botão "Já temos o suficiente" | Falta teste de necessidade **expirada** saindo da lista (hoje só a atendida é testada)                                        |
| RF-07 | Coberto     | Ações da Defesa Civil auditadas, travadas e com bloqueio do informante  | —                                                                                                                             |
| RF-08 | Coberto     | Policy `necessidades_select`; o assistente também filtra medicamento    | —                                                                                                                             |
| RF-09 | **Parcial** | Coluna `origem` (real, simulado, pendente) e seed rotulado `simulado`   | Dado **real** não tem campo de fonte nem de data de verificação; o critério "citam a fonte e a data" não tem onde ser exibido |

## 4. Requisitos não funcionais

- **RNF-01 Privacidade:** CPF e telefone só são lidos por quem precisa (Defesa Civil) e nunca aparecem em páginas públicas, logs ou respostas de API a doadores. Ver DEC-04.
- **RNF-02 Segurança:** RLS em todas as tabelas expostas; a chave `service_role` nunca vai ao cliente ou ao repositório; validação de entrada no servidor.
- **RNF-03 Celular primeiro:** os fluxos de doador, informante e coordenador funcionam em tela de 375 px, com estados de carregamento, vazio, erro e sem conexão.
- **RNF-04 Reprodutibilidade:** a demonstração roda a partir de `README.md` em ambiente limpo, com dados semente simulados, sem depender de serviço externo imprevisível (Nominatim, IA externa e hardware têm alternativa local).
- **RNF-05 Software livre/sem custo obrigatório:** nenhuma API paga ou chave secreta é necessária para o P0. A IA passa por interface única com alternativa local.
- **RNF-06 Acessibilidade básica:** contraste adequado, alvos de toque confortáveis, texto legível sem depender só de cor para o selo.

## 5. Jornada de demonstração (P0)

1. Informante cria um local com foto e abre uma necessidade.
2. Cidadão vê no mapa, reserva parte e recebe o QR.
3. Coordenador escaneia; a barra avança; ao atingir a meta o item sai sozinho.
4. Defesa Civil vê tudo no mapa e pausa um item.

Os passos de voluntário, LoRa e painel público entram na jornada se o P1 estiver estável.

## 6. Perguntas em aberto

| #   | Pergunta                                                                               | Bloqueia                          |
| --- | -------------------------------------------------------------------------------------- | --------------------------------- |
| Q1  | Formato dos dados repassados pela COINPEL (API, planilha, webhook, campos).            | Integração (P2)                   |
| Q2  | ONGs e paróquias podem ser pontos de coleta?                                           | Textos e tipos de local           |
| Q3  | API de IA externa conta como software livre?                                           | Escolha do provedor de IA (RF-15) |
| Q4  | Defesa Civil aceita publicação sem aprovação prévia, com selo "informado por cidadão"? | RF-01/RF-11: padrão do selo       |
| Q5  | A Defesa Civil terá rádios LoRa? Quem os usaria?                                       | Escopo real do LoRa (RF-14)       |
| Q6  | Prazo padrão de validade de uma necessidade (hipótese: 24 h).                          | RF-02, RF-06                      |

## Decisões vigentes

- **DEC-01 Foco:** hub de ajuda (o que **sai** da Defesa Civil para quem quer ajudar), não a plataforma completa de resiliência. Prevenção fica em P2.
- **DEC-02 LoRa:** simulador em P1, hardware em P2. A demonstração nunca afirma integração física se só houver simulação.
- **DEC-03 IA:** só onde há valor verificável, sempre com plano B determinístico; saída de IA nunca é dado oficial nem instrução de emergência. O assistente de linguagem natural já existe (ver [README do assistente](../src/lib/assistente/README.md)).
- **DEC-04 CPF:** só de informantes, em tabela separada legível apenas pelo próprio usuário e pela Defesa Civil; nunca em API pública, transparência ou logs. **Revisar a segurança antes da primeira migração que toque CPF.**
- **DEC-05 Contrato:** é o esquema Supabase (RLS, tipos gerados) mais funções RPC para o que precisa de atomicidade (reservar, confirmar entrega). Sem API REST paralela.
- **DEC-06 Responsáveis:** um dono por área, definido no [README](../README.md).
- **DEC-07 Merge:** depende de autorização humana e dos checks obrigatórios; revisão de outra IA é opcional.

## Pendências conhecidas (núcleo P0)

Conferidas em 2026-12-12, depois dos PRs #26 e #28: continuam abertas. Dono: banco (ver donos por área no [README](../README.md)).

- Mensagens de erro técnicas de constraint em `criar_local`/`criar_necessidade`; `criar_necessidade` não checa `bloqueado_de_criar`.
- `locais.criado_por` é legível por anônimos e permite ligar locais do mesmo autor; avaliar expor só `autor_nome`.
- Tabelas futuras podem nascer com escrita para `anon`/`authenticated`: usar `ALTER DEFAULT PRIVILEGES`.
- Bucket de fotos é público e pode mostrar pessoas (Q4).
- Não há fluxo para um informante virar "verificado"; só a Defesa Civil promove, manualmente.
