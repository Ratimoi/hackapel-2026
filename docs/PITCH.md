# Roteiro do pitch (5 min)

Dono: Arthur (produto). Tempos, falas, regras do que pode ser dito e o ensaio (Victor cuida do seed e das contas de teste). Conceito e requisitos: [PROJETO.md](PROJETO.md).

## Regra de ouro

Só mostramos funcionando o que está rodando no dia. O resto é dito como **próximo passo**, nunca como pronto (DEC-02, RF-09).

| Pode dizer "funciona"                                                                                                                    | Só como "próximo passo" ou "simulado"                                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Assistente de IA na tela inicial; recusa remédio e Pix                                                                                   | LoRa: simulador em `/defesa/lora`, mostrar só depois de testado logado e sempre como **simulado**     |
| Criar local com foto e abrir necessidade com meta e validade                                                                             | Funcionar sem internet (modo offline, RF-13)                                                          |
| Mapa e lista só com o que falta, urgentes primeiro, com a justificativa da prioridade em cada cartão (pesos de demonstração, só explica) | Vagas de voluntário e check-in (RF-10): tela pronta, mostrar só depois de testar inscrição e check-in |
| Reserva com QR e código de 6 dígitos (testado a 375 px)                                                                                  | Panorama da IA para a Defesa Civil (RF-15): mostrar só depois de testar logado                        |
| Confirmação pelo leitor de QR ou pelo código; meta fecha sozinha                                                                         | "Confirmado pela comunidade" (RF-11): banco pronto, tela ainda não                                    |
| Defesa Civil pausa qualquer item, com registro de quem fez                                                                               | Endereço de afetado escondido (RF-18): banco pronto, conferir telas e assistente antes de afirmar     |
| Informante cadastrado com CPF protegido; medicamento só para a Defesa Civil                                                              | Integração com a COINPEL                                                                              |
| Painel público de transparência, sem login e sem dados pessoais                                                                          | "Basta nome e telefone para doar": hoje a reserva exige conta                                         |
| Todo dado de demonstração aparece como **Simulado · dado de demonstração**                                                               |                                                                                                       |

Antes do pitch, o dono de cada área confirma se algum item da coluna da direita passou para a esquerda.

## Tempos

| Bloco              | Tempo       | Quem fala | Tela                         |
| ------------------ | ----------- | --------- | ---------------------------- |
| 1. Dor             | 0:00 – 0:45 | _definir_ | Slide: post de doação antigo |
| 2. Solução         | 0:45 – 1:15 | _definir_ | Slide: frase-resumo          |
| 3. Demonstração    | 1:15 – 3:45 | _definir_ | App ao vivo (375 px)         |
| 4. Diferenciais    | 3:45 – 4:30 | _definir_ | Slide: 4 diferenciais        |
| 5. Próximos passos | 4:30 – 5:00 | _definir_ | Slide: expansão              |

## Falas

### 1. Dor (45 s)

> Em maio de 2024, quando a água subiu, muita gente em Pelotas quis ajudar e não sabia onde. A informação era um post no Instagram que continuava circulando depois que a necessidade acabava. Não dizia quanto faltava. Resultado: roupa sobrando num lugar, água faltando no outro e gente indo ao lugar errado.

Só cite números (doadores, toneladas, desabrigados) com fonte oficial conferida antes do evento.

### 2. Solução (30 s)

> A COINPEL organiza o que **chega** à Defesa Civil. Nós organizamos o que **sai** para quem quer ajudar. Quem está no local cria um ponto de ajuda e diz o que falta. Quem quer ajudar vê no mapa, reserva e entrega com QR Code. Quando a meta é atingida, o pedido sai do ar sozinho.

### 3. Demonstração (2 min 30 s)

Contas fictícias equivalentes às personas de [PERSONAS.md](PERSONAS.md): Camila (doadora), Neusa (informante e coordenadora) e Márcio (Defesa Civil); Valdir percorre a consulta pública sem conta. Neusa cadastra o local com foto e abre um pedido de dez garrafas; Camila reserva quatro e mostra o QR; Neusa confirma pelo código; repetem para as seis restantes e o pedido some da lista; Márcio pausa outro pedido e confere a auditoria.

| Tempo       | Ação na tela                                                          | Fala curta                                                      |
| ----------- | --------------------------------------------------------------------- | --------------------------------------------------------------- |
| 1:15 – 1:45 | Neusa (informante) cria o local com foto e abre "10 garrafas de água" | "Ponto criado no meio do caos, sem cadastro prévio e sem fila." |
| 1:45 – 2:15 | Camila vê no mapa e na lista; rótulo **Simulado** visível             | "Só aparece o que falta, com quantidade e prazo."               |
| 2:15 – 2:45 | Camila reserva 4 e mostra o QR e o código                             | "A reserva evita 40 pessoas levarem a mesma coisa."             |
| 2:45 – 3:15 | Neusa confirma pelo código; a barra avança; repete com 6; o item some | "Meta atingida, o pedido sai do ar sozinho."                    |
| 3:15 – 3:45 | Márcio (Defesa Civil) pausa outro pedido e mostra o registro          | "A Defesa Civil manda em tudo, sem aprovar item por item."      |

O chat do assistente (RF-17) abre a demonstração: Camila pergunta "como posso ajudar?" (15 s, tirados do bloco dela). Se a IA não responder, a resposta vem do FAQ e a demonstração segue.

### 4. Diferenciais (45 s)

1. **Só o que falta:** quantidade, prazo e fechamento automático.
2. **Reserva com QR:** ninguém leva o que já foi garantido.
3. **Confiança sem burocracia:** informante identificado, foto obrigatória, Defesa Civil com a palavra final.
4. **Medicamento protegido:** só a Defesa Civil vê, imposto pelo banco e não só pela tela.
5. **Prioridade explicável:** cada pedido diz por que está na frente (urgência, quanto falta, prazo). É um apoio à decisão com pesos de demonstração; quem decide é a coordenação.

### 5. Próximos passos (30 s)

> Com mais tempo: rádio LoRa para criar pontos sem internet (hoje simulado), modo offline, vagas de voluntário e um painel público de transparência. Depois, integração com a COINPEL e outras cidades do RS.

## Dados de demonstração (com Victor)

Tudo marcado como **simulado** (RF-09, DEC-09), resetado antes do pitch. Lista completa de locais, pedidos e tarefas em [TESTES_E_DEMO.md](TESTES_E_DEMO.md):

- Contas fictícias: Neusa (informante e coordenadora), Camila (doadora), Márcio (Defesa Civil).
- Um local pronto com um pedido **perto da meta** e um pedido **urgente** (vence em até 24 h, DEC-08).
- Um pedido de **medicamento**, visível só para Márcio.
- Foto fictícia no celular de Neusa para criar o local ao vivo.

Limitações conhecidas, para as perguntas da banca: [LIMITACOES.md](LIMITACOES.md).

## Plano B

- Vídeo de 2 min 30 s da demonstração gravado no ensaio, pronto para tocar se o app ou a rede falharem.
- Abas já logadas com as três contas; o seed resetado minutos antes.
- Mapa fora: usar a lista, que mostra o mesmo conteúdo.
- Internet fora: hotspot de um celular; se não der, o vídeo.
- Servidor lento: o Render grátis dorme depois de 15 min parado e a primeira visita leva cerca de 50 s. Abrir o site 5 min antes e de novo logo antes de subir ao palco.

## Checklist do dia

- [ ] Coluna da direita da "Regra de ouro" revisada com os donos de área.
- [ ] Seed resetado e contas testadas.
- [ ] Site do Render acordado (abrir `https://hackapel-2026.onrender.com` minutos antes).
- [ ] Ensaio cronometrado com quem vai falar (meta: 4 min 45 s).
- [ ] Vídeo de reserva gravado.
- [ ] Números do bloco 1 com fonte, ou retirados.

## Antes de ensaiar

- `npm test` e `npm run test:db` passam; `npm run test:db:concorrencia` repete a disputa de duas conexões pelo mesmo pedido (precisa de Bash, PostgreSQL 16+ e a extensão `dblink`).
- Dois resets seguidos do seed reproduzem os cenários, com validades futuras e origem `simulado`.
- Percorrer a jornada a 375 px, a lista sem login e a navegação por teclado. A lista serve de alternativa se o mapa-base falhar.
