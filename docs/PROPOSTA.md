# Proposta de solução — Hackapel 2026 (Pelotas Resiliente)

**Foco:** um hub para quem quer ajudar saber **para onde ir, o que fazer e como fazer**, alimentado por quem está nos locais atingidos (alojamentos improvisados, pontos de coleta, áreas em recuperação), com a Defesa Civil no controle **sem precisar aprovar tudo**.

Versão 3: incorpora a revisão do Arthur e as respostas da equipe às perguntas da versão anterior.

---

## 1. Onde a solução se encaixa

- A **COINPEL** já organiza o que **chega** à Defesa Civil (mensagens do WhatsApp categorizadas).
- **Nós** organizamos o que **sai** para a população que quer ajudar. Hoje esse caminho é basicamente um post no Instagram, que continua circulando depois que a necessidade acabou, não diz quanto falta e manda gente ao lugar errado.

Perguntas do desafio atendidas:

- **3** (informação durante e após o evento, inclusive sem energia ou internet): núcleo.
- **1** (transparência das doações): consequência do rastreio.
- **2** (antecipação): pré-cadastro de voluntários e uso dos dados do kit.

---

## 2. Premissas que mudaram

Pelo que a equipe ouviu da Defesa Civil:

- **Alojamentos não são planejados.** São improvisados, surgem no pós-evento, só em casos extremos, e mudam de lugar a cada desastre.
- **Não há responsável fixo** em cada local, nem garantia de energia ou internet.
- **Pontos de coleta também variam**, porque a área afetada varia.
- A Defesa Civil, no meio do caos, **não consegue validar cada local e cada pedido** antes de publicar.
- Para verificar veracidade, a Defesa Civil usa **nome, CPF e foto do que está acontecendo**.

Consequência para o desenho: a plataforma **não pode depender de cadastro prévio de locais** nem de **aprovação manual de cada pedido**. Os locais nascem durante o evento, e a confiança vem de quem informa e de confirmações, não de uma fila de aprovação.

---

## 3. O conceito central: "Locais de ajuda"

Em vez de girar em torno do alojamento, a plataforma gira em torno de **locais de ajuda**, criados durante o evento. Cada local tem um **tipo**:

| Tipo                            | Exemplo                              | O que costuma pedir                                   |
| ------------------------------- | ------------------------------------ | ----------------------------------------------------- |
| **Ponto de coleta**             | ginásio, paróquia, sede de ONG       | itens e voluntários para triagem                      |
| **Área em recuperação**         | rua do Navegantes após a água baixar | voluntários para limpeza, telhas, material de limpeza |
| **Alojamento** (casos extremos) | escola improvisada                   | alimentos, água, higiene, roupas, colchões            |

Cada local tem:

- **endereço ou coordenada**, foto e quem o informou;
- **necessidades** de itens (com quantidade);
- **tarefas** com vagas para voluntários;
- um **selo de confiança** (ver seção 4).

Isso reduz a prioridade dos alojamentos, como a equipe pediu, sem excluí-los: alojamento passa a ser só mais um tipo de local. A maior parte do uso fica na **recuperação** (limpeza, carga, doação de material), que é o que mais mobiliza quem quer ajudar.

---

## 4. Quem cria, quem valida e quem fecha

### 4.1 Perfis

1. **Quem quer ajudar:** vê locais, necessidades e tarefas; reserva; entrega ou comparece. Para doar itens basta nome e telefone.
2. **Informante verificado:** qualquer pessoa com cadastro completo (**nome, CPF**, telefone confirmado). Pode **criar um local** e **abrir necessidades e tarefas**, sempre com **foto do que está acontecendo**. Normalmente é um agente da Defesa Civil, um líder comunitário, alguém de ONG ou um voluntário que está no local.
3. **Coordenador do local:** o informante que criou o local, ou quem ele ou a Defesa Civil indicar. Pode haver mais de um, e ele pode mudar com o tempo. É quem recebe doações e atualiza o local.
4. **Defesa Civil:** tem **liberdade total** sobre a plataforma. Cria, edita, confirma, pausa e remove **qualquer** local, necessidade ou tarefa, a qualquer momento e sem precisar justificar. Também nomeia e troca coordenadores e bloqueia informantes.

### 4.2 Validação por confiança, não por fila

A Defesa Civil **não aprova cada pedido**. Cada local mostra um selo:

| Selo                             | Como se chega nele                                                | O que a população vê                       |
| -------------------------------- | ----------------------------------------------------------------- | ------------------------------------------ |
| **Informado**                    | criado por um informante verificado, com foto                     | aparece, com aviso "informado por cidadão" |
| **Confirmado pela comunidade**   | outro informante verificado, no local, confirma (também com foto) | aparece normalmente                        |
| **Confirmado pela Defesa Civil** | um agente confirma pela plataforma ou pelo LoRa                   | aparece com destaque                       |

A Defesa Civil **não precisa** aprovar cada local para ele aparecer, mas **pode** agir sobre qualquer um quando quiser: adicionar pontos próprios, remover, pausar ou corrigir os de outros. Ela vê os locais novos no mapa, com foto e autor. Nada na plataforma impede ou atrasa uma decisão dela. Um informante com locais removidos perde a permissão. O CPF e a foto servem para responsabilizar quem informa errado, que é o mesmo critério que a Defesa Civil já usa.

### 4.3 Como se sabe que já tem o suficiente

Quatro mecanismos, do mais automático ao mais manual:

1. **Pela quantidade:** cada necessidade tem uma meta ("120 kg de arroz"). Reservas e entregas somam; quando a meta é atingida, o item **sai da lista sozinho**. O mesmo vale para vagas de voluntário.
2. **Por validade:** toda necessidade e toda tarefa **expiram** (por exemplo, em 24 h ou no horário da tarefa). Se ninguém renovar, ela some. Isso resolve o problema do post antigo que continua circulando.
3. **Pelo coordenador do local:** um botão **"já temos o suficiente"** pausa o item na hora, mesmo antes da meta (porque chegou doação por fora da plataforma, por exemplo).
4. **Pela Defesa Civil:** pode pausar ou fechar qualquer item ou local.

### 4.4 Quem abre e fecha as tarefas

- **Abre:** o coordenador do local ou a Defesa Civil. Ex.: "descarregar caminhão, sábado 14h, 8 pessoas, levar luva".
- **Fecha sozinha** quando as vagas lotam ou quando passa o horário.
- **Fecha manualmente:** o coordenador ou a Defesa Civil, se a tarefa deixar de ser necessária.

---

## 5. Como funciona o QR Code (antigo 3.4)

O objetivo do QR é **confirmar que a doação ou o voluntário chegou**. Isso fecha a conta da meta e alimenta a transparência.

**Quem gera:** a própria plataforma, automaticamente, quando a pessoa reserva ("vou levar 5 kg de arroz" ou "vou na tarefa de sábado").

**Onde ele fica:** no celular de quem vai ajudar (também pode ser impresso ou mostrado como print).

**Quem escaneia:** quem está recebendo no local (o coordenador ou qualquer voluntário que ele designar), usando a câmera do próprio celular na tela **"Receber"** da plataforma. Não precisa instalar nada.

**Na prática:**

```
Doador reserva 5 kg de arroz  →  recebe QR + endereço do local
            ↓
Chega no local e mostra o QR
            ↓
Quem recebe escaneia  →  "5 kg de arroz confirmados"  →  meta avança
```

**Alternativas quando algo falha:**

- **Sem câmera ou QR ilegível:** a reserva também tem um **código de 6 dígitos**, que pode ser digitado.
- **Ninguém com celular no local:** a doação é entregue mesmo assim e fica como **"entregue, não confirmada"**. O coordenador confirma depois, em lote.
- **Doação sem reserva** (alguém apareceu direto): quem recebe registra na tela "Receber" como entrada avulsa.

O ponto principal é a **reserva**, porque é ela que evita que 40 pessoas levem arroz para uma necessidade de 15 kg. O QR é só a forma mais rápida de confirmar a entrega.

---

## 6. LoRa: também para criar locais novos

Sim, dá para mandar o **endereço** (ou a **coordenada**) pela mensagem LoRa. Assim, um local que não estava registrado pode ser criado de dentro de uma área sem energia e sem internet.

**Como:**

- Usar placas com **Meshtastic** (firmware livre). Uma mensagem de texto comporta pouco mais de 200 caracteres, o que é suficiente para um endereço curto.
- Placas com **GPS** (ex.: T-Beam) enviam a **posição automaticamente**, sem precisar digitar endereço.
- Na sede da Defesa Civil (onde há internet), o gateway converte o endereço em coordenada usando o OpenStreetMap (Nominatim, livre) e cria o local no mapa.

**Formato de mensagem (exemplo):**

```
NOVO;ALOJ;R GOMES CARNEIRO 1200 NAVEGANTES;83P
NEC;L12;ARROZ 15KG;AGUA 100L;URG
TAREFA;L12;LIMPEZA;10P;SAB 9H
OK;L12;ARROZ
```

- `NOVO` cria o local e o servidor devolve um código curto (`L12`), usado nas mensagens seguintes.
- `NEC` abre necessidades, `TAREFA` abre tarefas, `OK` marca "já temos o suficiente".
- A tela do LoRa no celular monta essas mensagens com botões (o celular se conecta à placa por Bluetooth, sem internet), para ninguém precisar decorar o formato.

**Confiança:** o nó LoRa é entregue pela Defesa Civil a um agente ou informante verificado. Por isso, o local criado por LoRa já sai com o selo do agente que está com o rádio. Foto não passa pelo LoRa; ela pode ser enviada depois, quando houver conexão.

**No hackathon:** com placas, a demonstração ao vivo é um diferencial; sem placas, um **simulador** envia as mesmas mensagens.

---

## 7. A frente de quem quer ajudar

Tela inicial: **"Como você quer ajudar?"** → **Doar itens** · **Doar tempo**

(A opção de doar dinheiro foi **retirada**, porque pode gerar desconfiança na população.)

**Doar itens:**

1. Mapa e lista do que falta agora, com barra de progresso ("arroz: 40 de 120 kg"), por urgência e proximidade, mostrando o selo de confiança de cada local.
2. Reservar parte → receber QR e endereço → entregar → quem recebe escaneia.
3. Itens sem pedido aparecem como "não precisamos no momento".

**Doar tempo:**

1. Tarefas com vagas: onde, quando, quanto tempo, o que levar e por que importa.
2. Reservar vaga → lembrete → check-in por QR no local → horas registradas.
3. Tarefas que pedem habilidade (motorista, barco, enfermagem, eletricista) só aparecem para quem informou essa habilidade.
4. Certificado de horas de voluntariado (útil para estudantes como horas complementares).

**Regras por categoria:**

- **Medicamentos:** tratados **exclusivamente pela Defesa Civil**. Não aparecem para voluntários nem doadores. Um coordenador pode registrar a necessidade de medicamento no local, mas ela vai direto e só para a Defesa Civil, fora da lista pública.
- **Roupas:** só quando pedidas, com tamanho e tipo.
- **Alimentos:** não perecíveis, com validade mínima.

---

## 8. Como a Defesa Civil usa e fornece os dados

**Usa:**

- dados do kit (áreas alagadas em 2024, cotas de 0 a 4 m, domicílios do IBGE, escolas, UBS) para saber onde os locais de ajuda tendem a surgir e quais escolas fora de risco podem virar alojamento ou ponto de coleta;
- o mapa de locais criados durante o evento, com foto, autor e selo;
- metas, reservas e entregas de cada local;
- voluntários disponíveis e suas habilidades;
- mensagens e status dos nós LoRa;
- dados repassados pelo sistema da COINPEL (formato a confirmar).

**Fornece:**

- **para a população:** o que falta, onde entregar e que tarefas têm vaga;
- **para a transparência**, numa página pública sem dados pessoais: arrecadado e entregue por local, horas de voluntariado e linha do tempo do evento;
- **para o próximo evento:** histórico de onde surgiram locais, o que foi consumido e quantos voluntários foram acionados.

---

## 9. Onde entra a IA (requisito obrigatório)

1. **Estimar necessidades:** a partir do número e do perfil de pessoas num alojamento (ex.: 83 pessoas, 4 bebês), sugerir metas de consumo diário com base em padrões humanitários (Projeto Esfera). O coordenador só ajusta.
2. **Assistente para quem quer ajudar:** "tenho uma caminhonete e estou livre sábado de manhã" → encontra a tarefa e reserva.
3. **Apoio à Defesa Civil:** detectar **locais duplicados** (dois informantes criaram o mesmo local com endereços parecidos) e pedidos fora do padrão (quantidades exageradas), sinalizando para revisão. Também sugere redistribuição entre locais.

Para o requisito de software livre, a IA fica atrás de uma interface única, com opção de modelo aberto local (Ollama). A confirmar com a banca.

---

## 10. Antes do desastre (prevenção)

Mais leve que na versão anterior, já que alojamentos e pontos de coleta não são planejados:

- **Pré-cadastro de voluntários e informantes** (nome, CPF, habilidades, bairro), para que no evento já estejam verificados.
- **Mapa de apoio à decisão** com os dados do kit: onde estão os domicílios em área de risco e quais escolas fora de risco estão mais perto. A Defesa Civil usa isso para escolher locais rapidamente, sem cadastrá-los antes.
- **Nós LoRa** prontos para serem levados às áreas ameaçadas nos 7 a 10 dias de aviso das cheias.
- **Kit de 72 horas** para moradores das áreas de risco.

---

## 11. O que fica fora do protótipo

| Ideia                                    | Decisão      | Motivo                                                  |
| ---------------------------------------- | ------------ | ------------------------------------------------------- |
| Doar dinheiro / Pix                      | **Fora**     | Pode gerar desconfiança na população.                   |
| Organizar mensagens do WhatsApp          | **Fora**     | A COINPEL já faz. Nós integramos.                       |
| Cadastro prévio de alojamentos           | **Fora**     | Alojamentos são improvisados e mudam a cada evento.     |
| Aprovação manual de cada pedido          | **Fora**     | Inviável no caos. Substituída por selos de confiança.   |
| Acionar sirenes                          | **Fora**     | Risco de alarme falso; o Defesa Civil Alerta já existe. |
| Medicamentos para voluntários e doadores | **Fora**     | Tratados exclusivamente pela Defesa Civil.              |
| Previsão do tempo                        | **Expansão** | Exige validação científica.                             |
| Gamificação com pontos                   | **Fora**     | Vira certificado de horas de voluntariado.              |

---

## 12. Resumo da solução

**Um site (PWA) em que pessoas verificadas no local (agentes da Defesa Civil, líderes comunitários, voluntários) criam locais de ajuda e dizem o que falta, inclusive por rádio LoRa quando não há energia nem internet. Quem quer ajudar vê no mapa o que falta e onde, reserva a doação ou a vaga de voluntário e confirma a entrega por QR Code. Os pedidos se fecham sozinhos quando a meta é atingida ou o prazo vence, e tudo fica visível num painel público.**

### Telas para os wireframes

1. Início: "Como você quer ajudar?" + avisos oficiais.
2. Mapa e lista do que falta, com selos de confiança.
3. Item → reservar → QR + endereço.
4. Tarefas → reservar vaga → QR de check-in.
5. Cadastro (simples para doador; completo com CPF para voluntário e informante).
6. Criar local (tipo, endereço ou GPS, foto).
7. Painel do local: necessidades, tarefas, "já temos o suficiente".
8. "Receber": escanear QR, digitar código, entrada avulsa.
9. Montador de mensagem LoRa.
10. Defesa Civil: mapa geral, locais novos, alertas da IA, status LoRa.
11. Transparência pública.

### O que precisa funcionar na demonstração

1. Um informante cria um local com foto e abre uma necessidade e uma tarefa.
2. Um cidadão vê no mapa, reserva parte e recebe o QR.
3. O coordenador escaneia o QR e a barra avança; o item sai sozinho ao atingir a meta.
4. Um voluntário reserva vaga e faz check-in.
5. Uma mensagem LoRa (real ou simulada) cria um local novo com endereço e abre necessidades.
6. A Defesa Civil vê tudo no mapa e pausa um item.
7. O painel público atualiza.

### Stack (alinhada com o que já está na `main`)

- **App:** Next.js (App Router) + TypeScript + Tailwind, como PWA; deploy na Vercel.
- **Banco e autenticação:** Supabase (Postgres + Auth, com RLS nas tabelas). O login por e-mail e senha já existe; o cadastro de informante acrescenta CPF.
- **Fotos dos locais:** Supabase Storage.
- **Mapa:** Leaflet + OpenStreetMap.
- **Geocodificação:** Nominatim (OpenStreetMap).
- **LoRa:** Meshtastic + gateway (serial/MQTT → API) ou simulador.
- **QR:** geração e leitura pela câmera com bibliotecas livres.
- **IA:** interface única com opção de modelo local.

### Divisão sugerida (5 pessoas, 3 computadores)

- **Back + dados (1–2):** API, locais, reservas, metas e expiração, QR, dados do kit.
- **Front (1–2):** telas de quem ajuda, do local, "Receber", Defesa Civil e transparência.
- **IA + LoRa (1):** estimativas, assistente, duplicados, formato de mensagem, gateway ou simulador.
- **Produto + pitch (1, em paralelo):** wireframes, personas, fluxograma, validação, pitch.

---

## 13. Perguntas: respostas e pendências

| #   | Pergunta                                                       | Situação                                                                                                                                       |
| --- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | A COINPEL pode repassar as necessidades categorizadas?         | **Sim.** ⚠️ **Lembrete: perguntar o formato** (API, planilha, webhook, quais campos).                                                          |
| 2   | Quem é o responsável em cada alojamento?                       | **Não há responsável fixo**, nem certeza de internet ou luz. → Resolvido com informantes verificados e coordenadores de local que podem mudar. |
| 3   | Pontos de coleta são fixos? ONGs e paróquias podem ser pontos? | **Não são fixos**, a área afetada varia. ⚠️ **Perguntar se ONGs e paróquias podem ser pontos.**                                                |
| 4   | O que se exige para validar?                                   | **Nome, CPF e foto do que está acontecendo**, para verificar veracidade. → Usado no cadastro do informante e na criação de locais.             |
| 5   | Como tratar pedidos de medicamentos?                           | **Exclusivamente pela Defesa Civil**; não ficam disponíveis aos voluntários.                                                                   |
| 6   | API de IA externa conta como software livre?                   | **Arthur vai verificar.**                                                                                                                      |

Novas perguntas que surgiram desta versão: 7. A Defesa Civil aceita que informantes verificados publiquem locais **sem aprovação prévia**, com o selo "informado por cidadão"? (Ela tem liberdade total para adicionar e remover pontos de qualquer forma; a dúvida é só se prefere que nada apareça antes de ela confirmar. A plataforma pode ter essa opção como configuração.) 8. A Defesa Civil tem (ou pode ter) rádios LoRa ou outro rádio para os agentes? Quem ficaria com eles? 9. Quanto tempo um pedido deve ficar ativo antes de expirar?

---

## 14. Roteiro do pitch (5 min)

1. **Dor (45 s):** maio de 2024, milhares de pessoas querendo ajudar sem saber onde; post no Instagram gerando roupa sobrando, água faltando e gente indo ao lugar errado.
2. **Solução (30 s):** a frase-resumo e o encaixe com a COINPEL.
3. **Demonstração (2 min 30 s):** um local criado no meio do caos, inclusive por LoRa sem internet; o cidadão reserva, entrega e a meta fecha sozinha.
4. **Diferenciais (45 s):** só aparece o que falta, com quantidade e prazo; reserva com QR; confiança sem burocracia (CPF + foto + selos); funciona sem energia; transparência pública.
5. **Expansão (30 s):** integração com a COINPEL, outras cidades do RS, SMS, avisos hidrológicos.
