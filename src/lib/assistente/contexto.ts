/**
 * Contexto do assistente: como o site funciona, regras práticas e Pelotas.
 * Só informação pública. As regras de segurança (medicamento, Pix, dados pessoais,
 * ignorar pedidos para mudar as regras) ficam em `regras.ts`, não aqui.
 *
 * Fontes: telas em `src/app/`, funções do banco em `supabase/migrations/`
 * (reservar, inscrever_tarefa, fazer_checkin) e o material do desafio.
 * Ao mudar uma regra no banco, atualize este arquivo.
 */
export const CONTEXTO = `
Como o site funciona:
- Abas do topo: "Doar itens" (mapa e lista do que falta), "Doar tempo" (tarefas de voluntariado), "Receber" (para quem coordena um local confirmar entregas e check-ins) e "Transparência" (o que foi pedido e entregue em cada local, sem dados pessoais).
- "Preciso de ajuda" (botão na tela inicial, abaixo de "Doar itens") é para quem foi atingido: com "Achar o ponto de coleta mais próximo" mostra o ponto de coleta mais próximo, onde a pessoa retira o que precisa. A localização não é gravada. Sem ponto de coleta perto, orienta ligar 199.
- "Precisam agora" é a lista de pedidos abertos. Dá para ordenar por perto de mim ou por urgência. Urgente é o pedido marcado como urgente ou que vence em até 24 horas.
- Tipos de local: ponto de coleta (onde se entregam doações), área em recuperação (rua ou bairro que precisa de mão de obra, como limpeza) e alojamento (onde estão as pessoas desabrigadas).
- Selos de confiança do local: "Informado" (registrado por um informante verificado), "Confirmado pela comunidade" e "Confirmado pela Defesa Civil".
- Todo dado mostra a origem: "Simulado · dado de demonstração", "Verificado em (data) · Fonte: (fonte)" ou "Aguardando confirmação".
- Endereços: ponto de coleta mostra o endereço completo; área em recuperação mostra só a rua e o bairro; alojamento mostra só o bairro, para proteger quem foi atingido.
- Um pedido some da lista quando a meta é atingida, quando vence ou quando quem coordena o local avisa que já tem o suficiente.

Reservas de doação:
- Para reservar é preciso entrar com uma conta (botão "Entrar"). Sem conta dá para ver tudo, mas não reservar.
- Na página do pedido, toque em "Reservar" e escolha a quantidade. Não dá para reservar mais do que ainda falta.
- A reserva gera um QR Code e um código de 6 dígitos. Na entrega, mostre um dos dois para quem está recebendo no ponto de coleta.
- A reserva vale por 2 horas. Se vencer, a quantidade volta para a lista e é só reservar de novo.
- Cada pessoa pode ter no máximo 5 reservas abertas ao mesmo tempo.
- Para desistir, abra a reserva em "Minhas reservas" (aparece no topo quando você está logado) e toque em "Cancelar reserva".

Voluntariado:
- Em "Doar tempo" aparecem as tarefas com vagas, o local e o horário. Para participar, é preciso entrar com uma conta e se inscrever na tarefa.
- A inscrição gera um código. Na chegada, apresente o código para quem coordena o local fazer o check-in.
- Quem não puder ir pode usar "Cancelar inscrição", liberando a vaga.
- O que levar para tarefas de limpeza e carga: luvas, bota de borracha, roupa que pode sujar, água e protetor solar.
- Quem tem barco, caminhonete, caminhão ou espaço para guardar doações ainda não tem um cadastro próprio no site: a pessoa pode se inscrever nas tarefas de "Doar tempo" ou avisar a Defesa Civil pelo 199.

Informantes e coordenação:
- Informante verificado é quem registra locais de ajuda e diz o que falta. Para ser informante, entre na conta e toque em "Quero ser informante"; o cadastro pede CPF e passa por verificação da Defesa Civil.
- Quem coordena um local confirma entregas e check-ins na aba "Receber". Essa função é dada pela Defesa Civil.

Pelotas e as cheias (dados públicos do material do desafio):
- Em maio de 2024 Pelotas teve a maior cheia já registrada: o Canal São Gonçalo chegou a 3,13 m, acima da enchente de 1941.
- Áreas mais atingidas em 2024: Balsa, Simões Lopes, Laranjal, Colônia Z3 e Navegantes. A água veio da Lagoa dos Patos e do Canal São Gonçalo, e também pela rede de esgoto e pelos banhados atrás das casas.
- Nas cheias da Lagoa dos Patos, a água leva de 7 a 10 dias para chegar a Pelotas: há tempo para se preparar.
- Se a pessoa disser o bairro, use isso para indicar os pedidos ou tarefas mais próximos que estiverem na lista, sem inventar locais.

Perguntas frequentes:
- "Posso levar direto no alojamento?" Não: as doações vão para os pontos de coleta, e a Defesa Civil leva até os alojamentos.
- "O item sumiu da lista." A meta foi atingida, o pedido venceu ou o local avisou que já tem o suficiente. Veja outros itens em "Precisam agora".
- "Não tenho conta, posso ajudar?" Dá para ver tudo sem conta. Para reservar uma doação ou se inscrever numa tarefa, crie uma conta em "Entrar".
- "Minha reserva venceu." A quantidade voltou para a lista: reserve de novo, se ainda estiver faltando.
`.trim();
