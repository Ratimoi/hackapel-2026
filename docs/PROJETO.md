# Projeto — Hub de ajuda (Pelotas Resiliente)

Documento único: conceito, requisitos, decisões e plano. Status: **rascunho** (decisão final: equipe humana). Donos por área e fluxo de trabalho: [README](../README.md).

## 1. Conceito

A **COINPEL** organiza o que **chega** à Defesa Civil (mensagens do WhatsApp). Nós organizamos o que **sai** para quem quer ajudar. Hoje isso é um post no Instagram que continua circulando depois que a necessidade acaba, não diz quanto falta e manda gente ao lugar errado.

**Em uma frase:** pessoas verificadas no local criam _locais de ajuda_ e dizem o que falta (inclusive por rádio LoRa, sem energia nem internet); quem quer ajudar vê no mapa, reserva a doação ou a vaga e confirma a entrega por QR Code; os pedidos se fecham sozinhos ao atingir a meta ou vencer o prazo; tudo fica visível num painel público.

**Premissas ouvidas da Defesa Civil:** alojamentos e pontos de coleta são improvisados e mudam a cada evento; não há responsável fixo nem garantia de energia ou internet; ela não consegue validar cada pedido no meio do caos; para verificar veracidade usa **nome, CPF e foto**. Logo, nada de cadastro prévio de locais nem de fila de aprovação.

### Locais de ajuda

Criados durante o evento, com tipo **ponto de coleta**, **área em recuperação** ou **alojamento** (casos extremos). Cada um tem endereço ou coordenada, foto, autor, necessidades de itens (com meta), tarefas com vagas e um selo de confiança.

**Endereço de afetado nunca é público (DEC-14).** Ponto de coleta mostra o endereço completo; área em recuperação mostra rua e bairro, sem número; alojamento mostra só o bairro. Quem foi afetado e precisa de algo é orientado a **retirar no ponto de coleta mais próximo**, sem informar onde mora.

### Perfis

1. **Quem quer ajudar:** vê, reserva, entrega ou comparece. Para doar basta nome e telefone.
2. **Informante verificado:** nome, CPF e telefone. Cria locais, necessidades e tarefas, sempre com foto do que acontece.
3. **Coordenador do local:** quem criou ou quem for indicado; recebe doações e atualiza o local.
4. **Defesa Civil:** liberdade total. Cria, edita, pausa e remove qualquer local, necessidade ou tarefa, sem justificar; nomeia coordenadores e bloqueia informantes.

### Confiança sem fila

Selos: **Informado** (informante verificado, com foto) → **Confirmado pela comunidade** (outro informante, no local, com foto) → **Confirmado pela Defesa Civil**. A Defesa Civil não aprova cada local, mas pode agir sobre qualquer um. CPF e foto servem para responsabilizar quem informa errado; informante com locais removidos perde a permissão.

### Quando já tem o suficiente

1. **Meta:** reservas e entregas somam; atingida a meta, o item sai da lista.
2. **Validade:** toda necessidade e tarefa expira se ninguém renovar.
3. **Coordenador:** botão "já temos o suficiente" pausa na hora.
4. **Defesa Civil:** pausa ou fecha qualquer item ou local.

Tarefas: abertas pelo coordenador ou pela Defesa Civil; fecham ao lotar, ao passar o horário ou manualmente.

### QR Code

A plataforma gera QR e código de **6 dígitos** quando a pessoa reserva; quem recebe escaneia na tela "Receber" (ou digita o código) e a meta avança. A **reserva** é o ponto central: evita 40 pessoas levarem arroz para uma necessidade de 15 kg. Se não houver celular no local, a entrega fica "entregue, não confirmada" e o coordenador confirma em lote; doação sem reserva entra como entrada avulsa.

### LoRa

Placas com Meshtastic enviam mensagens curtas que criam locais e pedidos sem internet; o gateway na Defesa Civil geocodifica (Nominatim) e cria o local no mapa. Formato:

```
NOVO;ALOJ;R GOMES CARNEIRO 1200 NAVEGANTES;83P
NEC;L12;ARROZ 15KG;AGUA 100L;URG
TAREFA;L12;LIMPEZA;10P;SAB 9H
OK;L12;ARROZ
```

`NOVO` devolve um código curto (`L12`) usado nas mensagens seguintes. Foto não passa pelo LoRa. Sem placas, um **simulador** envia as mesmas mensagens.

### Regras por categoria

- **Medicamentos:** exclusivamente da Defesa Civil; nunca aparecem para voluntários nem doadores.
- **Roupas:** só quando pedidas, com tamanho e tipo. **Alimentos:** não perecíveis, com validade.
- **Dinheiro/Pix:** fora, para não gerar desconfiança.

### IA

Atrás de uma interface única, sempre com plano B determinístico: (1) **assistente para quem quer ajudar**, a IA obrigatória do edital (RF-17, P0; API pronta e testada com chave real, falta o chat na tela; ver [README](../src/lib/assistente/README.md)); (2) apoio à Defesa Civil: locais duplicados e pedidos fora do padrão; (3) estimativa de metas pelo Projeto Esfera (P2).

### Fora do escopo

Dinheiro/Pix, organizar mensagens do WhatsApp (a COINPEL já faz), cadastro prévio de alojamentos, aprovação manual de cada pedido, acionar sirenes, medicamentos para voluntários e doadores, previsão do tempo, gamificação.

## 2. Requisitos

### P0 — precisa funcionar na demonstração

| ID    | Requisito                                                                                                                                               |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-01 | Informante verificado cria um **local de ajuda** (tipo, endereço ou coordenada, foto).                                                                  |
| RF-02 | Coordenador abre uma **necessidade** com item, quantidade-meta e validade.                                                                              |
| RF-03 | Cidadão vê no mapa e na lista o que falta, com barra de progresso e selo de confiança do local.                                                         |
| RF-04 | Cidadão **reserva** parte de uma necessidade e recebe QR e código de 6 dígitos, com endereço.                                                           |
| RF-05 | Coordenador **confirma a entrega** por QR ou código; a meta avança.                                                                                     |
| RF-06 | A necessidade sai da lista pública ao atingir a meta, ao expirar ou ao ser pausada.                                                                     |
| RF-07 | Defesa Civil vê todos os locais e **pausa, edita ou remove** qualquer local, necessidade ou tarefa, sem aprovação prévia dos demais.                    |
| RF-08 | Necessidade de **medicamento** nunca aparece na lista pública nem para doadores; só a Defesa Civil a vê.                                                |
| RF-09 | Todo dado exibido indica se é **real, simulado ou pendente de validação**; dados de demonstração são marcados como simulados.                           |
| RF-17 | **Assistente de IA** no início do site responde como doar ou ser voluntário, com as regras da Defesa Civil e plano B por FAQ.                           |
| RF-18 | **Privacidade dos afetados**: nenhuma rota pública mostra endereço de afetado; quem precisa de ajuda é levado ao ponto de coleta mais próximo (DEC-14). |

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

**P2 (só com folga):** hardware Meshtastic real, estimativa de metas por IA, certificado de horas, pré-cadastro de voluntários, mapa de apoio à decisão com dados do kit, integração com a COINPEL.

### Critérios de aceitação do P0

Execute cada critério antes de marcar o requisito como concluído.

| Req   | Critério                                                                                                                                                                                                                                                                                                                                                 |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-01 | Dado um informante autenticado, ao enviar tipo, localização e foto, o local aparece no mapa com autor e selo "Informado". Sem foto ou sem login, a criação é rejeitada com mensagem de erro.                                                                                                                                                             |
| RF-02 | Necessidade exige item, meta > 0 e validade futura. Valores inválidos são rejeitados.                                                                                                                                                                                                                                                                    |
| RF-03 | A lista mostra apenas necessidades ativas (não expiradas, não pausadas, meta não atingida), ordenadas por urgência (DEC-08) e depois por distância quando houver localização.                                                                                                                                                                            |
| RF-04 | Reservar mais que o saldo (meta − reservado − entregue) é rejeitado, inclusive com duas reservas concorrentes. Cada reserva gera QR e código únicos.                                                                                                                                                                                                     |
| RF-05 | Escanear ou digitar um código válido confirma a reserva uma única vez. Reutilizar o mesmo código não aumenta a meta. Só o coordenador do local confirma.                                                                                                                                                                                                 |
| RF-06 | Ao atingir a meta, expirar ou pausar, o item some da lista pública sem ação manual (exceto a pausa). O saldo exibido nunca é negativo.                                                                                                                                                                                                                   |
| RF-07 | Perfil Defesa Civil altera ou remove qualquer item; as ações ficam registradas (quem, quando, o quê). Um informante que teve locais removidos perde a permissão de criar.                                                                                                                                                                                |
| RF-08 | Anônimo e doador autenticado não recebem necessidades de medicamento por nenhuma rota. Isso é imposto por RLS, não só pela interface.                                                                                                                                                                                                                    |
| RF-09 | Nenhuma tela da demonstração apresenta dado simulado sem o rótulo "simulado"; dados reais citam a fonte e a data, com os textos da DEC-09.                                                                                                                                                                                                               |
| RF-17 | Na tela inicial, uma pergunta sobre como doar ou ser voluntário recebe resposta em até 10 s. Pedidos de remédio ou Pix são recusados com orientação. Sem chave, com a API fora ou com o banco fora, a resposta vem do FAQ, sem erro na tela. CPF, telefone e e-mail são removidos antes de sair para o provedor.                                         |
| RF-18 | Anônimo e doador autenticado recebem zero números de casa de área em recuperação e zero endereços ou coordenadas exatas de alojamento, por qualquer rota (banco, telas, mapa, busca, assistente e logs); a regra é imposta no banco. Quem diz precisar de ajuda (tela ou assistente) vê a orientação da DEC-14 com o ponto de coleta ativo mais próximo. |

### Não funcionais

- **Privacidade:** CPF e telefone só são lidos por quem precisa (Defesa Civil); nunca em páginas públicas, logs ou APIs a doadores. Endereço de afetado segue a DEC-14.
- **Segurança:** RLS em todas as tabelas expostas; `service_role` nunca vai ao cliente nem ao repositório; validação de entrada no servidor.
- **Celular primeiro:** fluxos funcionam em 375 px, com estados de carregamento, vazio, erro e sem conexão.
- **Reprodutibilidade:** a demonstração roda a partir do README, com dados semente simulados e sem depender de serviço externo imprevisível.
- **Sem custo obrigatório:** nenhuma API paga é necessária para o P0; IA e geocodificação têm alternativa local.
- **Acessibilidade básica:** contraste, alvos de toque confortáveis, selo legível sem depender só de cor.

### Jornada de demonstração

1. Cidadão pergunta ao assistente de IA como pode ajudar.
2. Informante cria um local com foto e abre uma necessidade e uma tarefa.
3. Cidadão vê no mapa, reserva parte e recebe o QR.
4. Coordenador escaneia; a barra avança; ao atingir a meta o item sai sozinho.
5. Voluntário reserva vaga e faz check-in.
6. Mensagem LoRa (real ou simulada) cria um local novo.
7. Defesa Civil vê tudo no mapa e pausa um item; o painel público atualiza.
8. Quem foi atingido pergunta ao assistente onde conseguir comida: recebe a orientação da DEC-14 e o ponto de coleta mais próximo, sem informar nem ver endereço de afetado (RF-18).

Os passos 5 a 7 entram se o P1 estiver estável. O passo 8 entra junto com o passo 1, no mesmo chat.

## 3. Decisões vigentes

- **DEC-01 Foco:** hub de ajuda (o que **sai** da Defesa Civil), não a plataforma completa de resiliência. Prevenção fica em P2.
- **DEC-02 LoRa:** simulador em P1, hardware em P2. A demonstração nunca afirma integração física se só houver simulação.
- **DEC-03 IA:** só onde há valor verificável, sempre com plano B; saída de IA nunca é dado oficial nem instrução de emergência.
- **DEC-04 CPF:** só de informantes, em tabela separada legível apenas pelo próprio usuário e pela Defesa Civil; nunca em API pública, transparência ou logs. **Revisar a segurança antes da primeira migração que toque CPF.**
- **DEC-05 Contrato:** é o esquema Supabase (RLS, tipos gerados) mais funções RPC para o que precisa de atomicidade (reservar, confirmar entrega). Sem API REST paralela.
- **DEC-06 Responsáveis:** um dono por área, definido no [README](../README.md).
- **DEC-07 Merge:** depende de autorização humana e dos checks obrigatórios; revisão de outra IA é opcional.
- **DEC-08 Urgente** (produto, 2026-12-12): uma necessidade é urgente se **foi marcada** pelo coordenador ou pela Defesa Civil **ou** se **vence em até 24 h com saldo aberto**. A regra é calculada no banco (`necessidades_ativas`), e o filtro "Urgente", a ordenação e o destaque na tela usam esse mesmo campo; a tela não recalcula. Alternativa rejeitada: só a marcação manual (vencimento próximo passaria despercebido) ou só a regra de 48 h (o coordenador não conseguiria sinalizar uma falta crítica).
- **DEC-09 Rótulos de origem (RF-09)** (produto, 2026-12-12): sempre em texto, nunca só por cor, em mapa, lista, detalhe, reservas e painel da Defesa Civil.

  | Origem     | Rótulo exibido                                      | Observação                                                           |
  | ---------- | --------------------------------------------------- | -------------------------------------------------------------------- |
  | `simulado` | **Simulado · dado de demonstração**                 | Todo o seed e todo dado criado na demonstração                       |
  | `real`     | **Verificado em {dd/mm} às {hh}h · Fonte: {fonte}** | Ex.: "Verificado em 12/12 às 14h · Fonte: Defesa Civil"              |
  | `pendente` | **Aguardando confirmação**                          | Também usado se um dado `real` chegar sem `fonte` (proteção da tela) |

- **DEC-10 Provedor de IA** (2026-12-12): a organização liberou a API do Gemini no chatbot do protótipo (responde a Q3 para o protótipo). Software livre fica para depois do evento.

- **DEC-11 Selo "Confirmado pela comunidade"** (2026-12-12, RF-11): um local passa de **Informado** para **Confirmado pela comunidade** com **1 confirmação** que cumpra todas as regras abaixo. A regra é imposta no banco (RPC), não só na tela.
  - **Quem confirma:** informante ou coordenador ativo e não bloqueado, **diferente de quem criou o local**. Cidadão comum não confirma. Um voto por pessoa e por local; repetir não muda nada.
  - **No local:** o navegador envia a localização e o banco recusa se estiver a **mais de 300 m** do local (ou se o local não tiver coordenadas). Sem permissão de localização, a tela explica por que precisa dela.
  - **Foto obrigatória**, tirada na hora, guardada no bucket com a confirmação.
  - **Registro:** quem confirmou, quando, distância e foto ficam na auditoria (a Defesa Civil vê; o público vê só o selo).
  - **Limites:** só sobe de `informado` para `comunidade`; nunca rebaixa nem toca no selo `defesa_civil`. A Defesa Civil continua podendo mudar qualquer selo. Dado simulado também pode ser confirmado (para a demonstração), e continua rotulado como simulado (DEC-09).
  - **Fora do escopo do protótipo:** perder o selo com o tempo ou com denúncias.

- **DEC-12 Política de fotos** (2026-12-12, RF-01, RF-11, Q4): a foto mostra **o lugar e o que falta, não pessoas**. Vale para a foto do local e para a da confirmação da comunidade (DEC-11).
  - **Na tela de envio:** aviso "Fotografe o lugar e o que falta. Evite rostos e placas de carro." e uma confirmação marcada pelo informante antes de enviar.
  - **Metadados:** o navegador regrava a imagem antes do envio e descarta GPS, data e modelo do aparelho (de quebra, reduz o tamanho).
  - **Alojamento:** a foto **não é pública**; só Defesa Civil e coordenadores do local veem (URL assinada e temporária). Ponto de coleta e área em recuperação seguem com foto pública.
  - **Moderação sem fila:** a foto aparece na hora; a **Defesa Civil remove qualquer foto** (apaga o arquivo, o local fica sem foto e a ação vai para a auditoria). Foto com rosto identificável ou dado pessoal é motivo para remover; informante reincidente pode ser bloqueado.
  - **Remoção do local** apaga também a foto do bucket.
  - **Fora do escopo do protótipo:** denúncia de foto pelo público e desfoque automático de rostos.
  - Q4 segue a hipótese da DEC-15 até a Defesa Civil confirmar.

- **DEC-13 ONGs e paróquias** (2026-12-12, responde Q2): podem ser **pontos de coleta**, com um responsável cadastrado como informante (nome, CPF e foto), seguindo as mesmas regras e selos de qualquer local.

- **DEC-14 Privacidade dos afetados** (2026-12-12, RF-18): **o endereço de quem foi afetado nunca é divulgado**; quem precisa de ajuda retira no ponto de coleta mais próximo.
  - **Centro de distribuição = ponto de coleta.** O mesmo ponto que recebe doações entrega a quem precisa; não há tipo novo de local.
  - **O que o público (anônimo e doador) vê, por tipo:**

    | Tipo                | Endereço público             | Mapa                            | Quem vê o endereço completo  |
    | ------------------- | ---------------------------- | ------------------------------- | ---------------------------- |
    | Ponto de coleta     | Completo                     | Pino exato                      | Todos                        |
    | Área em recuperação | Rua e bairro, **sem número** | Pino na rua (sem casa)          | Defesa Civil e coordenadores |
    | Alojamento          | **Só o bairro**              | Sem pino exato (área do bairro) | Defesa Civil e coordenadores |

  - **Doação para alojamento** é entregue no ponto de coleta mais próximo, nunca direto no alojamento.
  - **Tarefa em área em recuperação:** o ponto de encontro é um lugar público (esquina, praça), nunca a casa de um morador; nome de morador não aparece.
  - **Texto da orientação** (tela e assistente), a quem diz precisar de ajuda: "Para proteger quem foi atingido, não pedimos nem mostramos endereços de pessoas afetadas. Você pode retirar o que precisa no ponto de coleta mais próximo: {nome} · {endereço} · a {distância}." Se não houver ponto ativo: "No momento não há ponto de coleta ativo perto de você. Ligue para a Defesa Civil: 199."
  - **Assistente:** nunca pede, repete nem guarda endereço de afetado; responde com a orientação acima.
  - **Imposto no banco** (coluna/RLS e RPC), não só na tela, como o RF-08 faz com medicamento.

- **DEC-15 Hipóteses da Defesa Civil para o protótipo** (2026-12-12, Q4, Q5 e Q6). A Defesa Civil ainda não respondeu; o time adota estas hipóteses para a demonstração, com **dados simulados**. Nenhuma delas é apresentada como posição da Defesa Civil. Quando a resposta chegar, cada item vira uma DEC própria e substitui o daqui.
  - **Publicação sem aprovação prévia (Q4):** local e pedido de informante verificado entram no ar na hora, com selo "Informado"; a Defesa Civil pausa ou remove depois, com registro na auditoria. É o que o banco já faz (RF-01, RF-11, DEC-12).
  - **Validade padrão de um pedido (Q6):** 24 h, renovável por quem coordena. Já usada no banco, no LoRa e na regra de urgência da DEC-08.
  - **Rádios LoRa (Q5):** o protótipo usa só o simulador em `/defesa/lora`, operado pela Defesa Civil, sempre com o rótulo "Simulado". Rádio real fica em P2 (RF-14).

### Perguntas em aberto

| #   | Pergunta                                                                                                                                                              | Bloqueia                    |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Q1  | Formato dos dados repassados pela COINPEL. **Parcial:** é uma API; faltam campos, autenticação e acesso.                                                              | Integração (P2)             |
| Q2  | ONGs e paróquias podem ser pontos de coleta? **Respondida:** sim (DEC-13).                                                                                            | Tipos de local              |
| Q3  | API de IA externa conta como software livre? **Respondida para o protótipo:** a organização liberou a API do Gemini no chatbot (DEC-10).                              | Provedor de IA (RF-15/17)   |
| Q4  | Defesa Civil aceita publicação sem aprovação prévia, com selo "informado"? **Hipótese adotada para o protótipo (DEC-15):** sim; aguarda confirmação da Defesa Civil.  | RF-01/RF-11                 |
| Q5  | A Defesa Civil terá rádios LoRa? Quem os usaria? **Hipótese adotada para o protótipo (DEC-15):** só simulador; aguarda confirmação.                                   | Escopo real do LoRa (RF-14) |
| Q6  | Prazo padrão de validade de uma necessidade (hipótese: 24 h, já usada no banco e no LoRa). **Hipótese adotada para o protótipo (DEC-15):** 24 h; aguarda confirmação. | RF-02, RF-06                |

### Pendências conhecidas (núcleo P0)

- Fotos (DEC-12): banco feito (bucket privado `fotos-privadas` para alojamento e confirmações, `remover_foto_local`, fila `fotos_a_apagar`/`fotos_apagadas`, foto apagada com o local). Falta, no app (Felipe): aviso e confirmação na tela, metadados removidos no navegador, enviar alojamento e confirmação para `fotos-privadas`, URL assinada na leitura, ação da Defesa Civil de remover foto e drenar a fila apagando pela API do Storage.
- Falta `not-found.tsx` e `error.tsx` em português (hoje aparece a tela padrão do Next) e o toque dos filtros da tela inicial é menor que 44 px.
- Cadastro de informante (CPF) existe só no banco ([RFC-CPF](RFC-CPF.md)); falta a tela de cadastro e a de verificação pela Defesa Civil. O CPF é autodeclarado: a conferência do documento é humana.

## 4. Plano de implementação

### Estado atual (main)

| Já existe                                                                                                                                                                                                                                                                                                                                       | Falta                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Auth e-mail/senha, proxy de sessão, perfis e papéis                                                                                                                                                                                                                                                                                             | Jornada logada vista num navegador               |
| Tabelas `profiles`, `locais`, `coordenadores_local`, `necessidades`, `reservas`, `auditoria`, CPF em schema privado, tarefas, inscrições, entrada avulsa e sinais da IA + RLS                                                                                                                                                                   | Fila offline                                     |
| RPCs do núcleo (`criar_local`, `criar_necessidade`, `reservar`, `confirmar_entrega`, `alterar_status_*`, `definir_origem`, ...) e do P1 (`criar_tarefa`, `inscrever_tarefa`, `fazer_checkin`, `registrar_entrada_avulsa`, `confirmar_avulsas`, `registrar_sinais`, `painel_publico`, `lora_novo`, `lora_necessidade`, `lora_tarefa`, `lora_ok`) | —                                                |
| Decisões da Defesa Civil travadas; reservas com prazo, expiração e limite de 5 por pessoa                                                                                                                                                                                                                                                       | —                                                |
| Bucket de fotos com política por usuário                                                                                                                                                                                                                                                                                                        | Leitura pública controlada das fotos, miniaturas |
| Assistente de IA (RF-17): rota `/api/assistente` e chat na tela inicial; Gemini, regras, FAQ, plano B sem banco, limite por visitante, testes                                                                                                                                                                                                   | —                                                |
| Telas do MVP na base visual (#54, #57): início e mapa, o que falta, detalhe, reservar, QR, minhas reservas, receber (leitor de QR), cadastro de informante com CPF, Defesa Civil, transparência                                                                                                                                                 | Telas de tarefas e entrada avulsa; PWA/offline   |
| CI, CodeQL, testes de banco (`npm run test:db`), `seed.sql` simulado                                                                                                                                                                                                                                                                            | Testes por domínio                               |

### Estrutura alvo

`src/app` só roteia (páginas finas, server actions, route handlers); regra de negócio e acesso a dados ficam em `src/lib/<domínio>/`, para o front poder ser refeito sem tocar no back. Atomicidade fica no banco (DEC-05). Cada pasta só nasce quando o primeiro código dela existir.

```
src/app/api/         lora, geocodificar, ia, cron, publico   (só o que RPC/RLS não cobre)
src/components/      UI compartilhada
src/hooks/           geolocalização, online/offline, scanner
src/lib/             um domínio por pasta: locais, necessidades, reservas, tarefas, entregas,
                     defesa, transparencia, lora, ia, geo, qr, fotos, offline, validacao, kit
supabase/            migrations (uma por entrega, com teste), tests, seed.sql (dados simulados)
```

Tudo é TypeScript (`strict`); sem `.js`/`.jsx`, exceto configs. Por domínio: `tipos.ts`, `esquemas.ts`, `consultas.ts`, `servico.ts`, `*.test.ts`; módulos de servidor começam com `import "server-only"`.

### Situação do P0 (auditoria de 2026-12-12)

"Coberto" = há implementação e teste. **Nenhum requisito está concluído** até o critério ser executado no banco remoto e na interface.

| Req   | Situação    | Lacuna                                                                                                                                                                                                                                                                                                                   |
| ----- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| RF-01 | Coberto     | —                                                                                                                                                                                                                                                                                                                        |
| RF-02 | Coberto     | — (migration `lacunas_p0`: checa bloqueio e dá mensagens claras)                                                                                                                                                                                                                                                         |
| RF-03 | Coberto     | `/locais` consome `necessidades_ativas` (urgência, depois distância; urgente inclui vencimento em até 24 h, DEC-08) e tem o botão "Ordenar por perto de mim"                                                                                                                                                             |
| RF-04 | Coberto     | `reservar` usa `for update` (guarda estrutural no teste); a corrida entre duas sessões não cabe numa transação com rollback e é conferida à mão                                                                                                                                                                          |
| RF-05 | Coberto     | —                                                                                                                                                                                                                                                                                                                        |
| RF-06 | Coberto     | Teste de necessidade expirada incluído                                                                                                                                                                                                                                                                                   |
| RF-07 | Coberto     | —                                                                                                                                                                                                                                                                                                                        |
| RF-08 | Coberto     | —                                                                                                                                                                                                                                                                                                                        |
| RF-09 | Coberto     | Rótulos da DEC-09 em mapa, detalhe, Defesa Civil, transparência e tarefas (`rotuloOrigem`, #88)                                                                                                                                                                                                                          |
| RF-17 | Coberto     | Chat na tela inicial (#61), testado num navegador a 375 px; `GEMINI_API_KEY` já está na Vercel (resposta com `fonte: ia`)                                                                                                                                                                                                |
| RF-18 | **Parcial** | Banco feito: `endereco`, `lat` e `lng` guardam só o valor público por tipo; o real fica em colunas sem GRANT e sai por `local_completo` (Defesa Civil, coordenador e criador); `ponto_coleta_mais_proximo(lat, lng)` serve a orientação. Falta: telas e orientação (Felipe), assistente (Miguel), seed e testes (Victor) |

### Situação do P1 (2026-12-12, depois de #54 a #62)

| Req   | Situação           | O que falta                                                                                                                                                                                                                                                                          |
| ----- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| RF-10 | Só banco           | Telas de tarefas, inscrição e check-in (RPCs prontas no #62)                                                                                                                                                                                                                         |
| RF-11 | Parcial            | Regra decidida (DEC-11) e RPC `confirmar_local_comunidade(local, lat, lng, foto)` pronta no banco (300 m, foto, auditoria, sem rebaixar); falta o fluxo na tela (Felipe): pedir a localização, tirar a foto na hora, enviar para `fotos-privadas` na pasta do usuário e chamar a RPC |
| RF-12 | Coberto            | `/transparencia` é rota pública (conferido num navegador a 375 px, sem login)                                                                                                                                                                                                        |
| RF-13 | Não iniciado       | PWA offline, fila e sincronização                                                                                                                                                                                                                                                    |
| RF-14 | Coberto (simulado) | Tela `/defesa/lora` (#67) sobre o interpretador e as RPCs `lora_*` (#65); falta percorrer logado como Defesa Civil num navegador                                                                                                                                                     |
| RF-15 | Coberto            | Panorama e sinais (#55), gravação dos sinais (#63) e o panorama montado na `/defesa`; falta ver logado como Defesa Civil                                                                                                                                                             |
| RF-16 | Só banco           | Telas de entrada avulsa e confirmação em lote (RPCs prontas no #62)                                                                                                                                                                                                                  |

### Fases

Cada tarefa tem o dono da área (README) e só é marcada como concluída após executar o critério.

**Fase 0 — Fundação:** CI local e Supabase configurados (feito); auditoria do esquema contra RF-01…RF-09 (feita, ver acima).

**Fase 1 — P0 back** (dono: banco; não depende do design)

| #   | Tarefa                                                                      | Req      | Critério                                       |
| --- | --------------------------------------------------------------------------- | -------- | ---------------------------------------------- |
| 1.1 | Foto obrigatória, selo "Informado", autor                                   | RF-01    | sem foto/login → erro; teste SQL               |
| 1.2 | Necessidade: item, meta > 0, validade futura                                | RF-02    | valores inválidos rejeitados                   |
| 1.3 | Consulta pública de ativas, por urgência e distância                        | RF-03/06 | saldo nunca negativo                           |
| 1.4 | Reserva atômica + QR/código únicos                                          | RF-04    | duas reservas concorrentes não passam do saldo |
| 1.5 | Confirmação única, só coordenador                                           | RF-05    | reuso do código não altera a meta              |
| 1.6 | Fechamento automático (meta/validade)                                       | RF-06    | item some sozinho                              |
| 1.7 | Defesa Civil age em tudo + auditoria + perda de permissão                   | RF-07    | auditoria registra quem/quando/o quê           |
| 1.8 | Medicamento só para Defesa Civil, por RLS                                   | RF-08    | anônimo e doador não recebem por rota nenhuma  |
| 1.9 | CPF em schema privado, só por RPC (feito no banco; revisão humana pendente) | DEC-04   | CPF ilegível por doador/público                |

**Fase 2 — P0 front** (só após o design final): telas da jornada, estados de carregamento/vazio/erro/sem conexão, 375 px, rótulo real/simulado. Consome só `lib/*`.

**Fase 3 — P1:** tarefas e check-in (RF-10) → selos (RF-11) → transparência (RF-12) → simulador LoRa (RF-14) → offline (RF-13, exige idempotência em 1.4/1.5) → IA de apoio (RF-15) → entrada avulsa e lote (RF-16).

**Fase 4 — P2**, só com folga. **Fase 5 — estabilização:** congelar funcionalidades, QA ponta a ponta da jornada, README reproduzível, pitch. Cenários de teste, dados simulados e ensaio da demo: [TESTES_E_DEMO.md](TESTES_E_DEMO.md), com as [personas](PERSONAS.md).

### Riscos

- CPF (DEC-04): revisar RLS antes de migrar.
- Atomicidade e idempotência de reserva/entrega (base do offline).
- Nominatim e IA externa indisponíveis: sempre ter alternativa local.
- Mexer em `src/app` e `components` antes do design fechar gera retrabalho.

## 5. Pitch (5 min)

Roteiro com tempos, falas, regra do que pode ser dito como pronto e plano B: [PITCH.md](PITCH.md).
