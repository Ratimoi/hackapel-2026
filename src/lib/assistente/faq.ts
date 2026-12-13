/** Plano B: respostas fixas quando a IA não está disponível. */

type Entrada = { palavras: string[]; resposta: string };

const EMERGENCIA = "Emergência: Defesa Civil 199 · Bombeiros 193 · SAMU 192";

const passos = (abertura: string, ...itens: string[]) =>
  [abertura, "", ...itens.map((p, i) => `${i + 1}. ${p}`)].join("\n");

const ENTRADAS: Entrada[] = [
  {
    palavras: ["emergencia", "socorro", "resgate", "risco de vida", "ilhad"],
    resposta: `Se há risco de vida, ligue agora.\n\n${EMERGENCIA}`,
  },
  {
    palavras: ["remedio", "medicamento", "farmacia"],
    resposta: passos(
      "Medicamentos não são recebidos: eles ficam só com a Defesa Civil.",
      "Veja em Precisam agora o que está faltando.",
      "Toque em Reservar no item que você pode levar.",
    ),
  },
  {
    palavras: ["dinheiro", "pix", "transferencia", "deposito"],
    resposta: passos(
      "A plataforma não recebe dinheiro nem Pix.",
      "Doe itens: veja a lista em Doar itens.",
      "Ou doe seu tempo: veja as tarefas em Doar tempo.",
    ),
  },
  {
    // DEC-14: quem foi atingido retira no ponto de coleta, sem informar onde mora.
    // Antes de "roupa", "doar" e "onde", que também casam com esses pedidos.
    palavras: [
      "preciso de ajuda",
      "precisamos de ajuda",
      "preciso de comida",
      "preciso de agua",
      "preciso de roupa",
      "preciso de abrigo",
      "fui atingid",
      "fomos atingid",
      "fui afetad",
      "fomos afetad",
      "perdi tudo",
      "perdemos tudo",
      "perdi minha casa",
      "desabrigad",
      "desalojad",
      "receber doac",
      "receber ajuda",
      "retirar",
    ],
    resposta: [
      "Para proteger quem foi atingido, não pedimos nem mostramos endereços de pessoas afetadas.",
      "",
      '1. Na tela inicial, toque em "Preciso de ajuda".',
      '2. Toque em "Achar o ponto de coleta mais próximo" para ver o ponto de coleta mais próximo.',
      "3. Vá até lá e retire o que precisa.",
      "",
      "Sem ponto de coleta ativo perto de você? Ligue para a Defesa Civil: 199.",
    ].join("\n"),
  },
  {
    palavras: ["roupa", "agasalho", "calcado", "sapato", "cobertor"],
    resposta: passos(
      "Roupas e cobertores só quando aparecem na lista.",
      "Procure o item em Precisam agora e confira o tamanho pedido.",
      "Toque em Reservar e leve peças limpas e em bom estado.",
    ),
  },
  {
    palavras: [
      "voluntari",
      "trabalhar",
      "ajudar com",
      "mao de obra",
      "tempo",
      "barco",
      "caminhonete",
      "carro",
      "veiculo",
    ],
    resposta: passos(
      "Que bom que você quer ajudar com seu tempo!",
      "Toque em Doar tempo no topo da tela.",
      "Escolha uma tarefa com vagas e toque em Reservar.",
      "No local, mostre o QR Code para fazer o check-in.",
    ),
  },
  {
    palavras: ["onde", "entregar", "levar", "ponto de coleta", "endereco"],
    resposta: passos(
      "As doações vão para pontos de coleta, não para os alojamentos.",
      "Reserve o item na lista do que está faltando.",
      "Leve até o ponto de coleta que aparece na reserva.",
      "Mostre o QR Code ou o código de 6 dígitos na entrega.",
    ),
  },
  {
    palavras: ["doar", "doacao", "comida", "alimento", "agua", "item"],
    resposta: passos(
      "Leve só o que está faltando, assim nada sobra.",
      "Veja a lista em Precisam agora.",
      "Toque em Reservar e escolha a quantidade.",
      "Leve ao ponto de coleta e mostre o QR Code.",
    ),
  },
];

const PADRAO = passos(
  "Você pode ajudar de duas formas:",
  "Doar itens: reserve o que está faltando e leve ao ponto de coleta.",
  "Doar tempo: reserve uma vaga numa tarefa de voluntariado.",
);

function normalizar(texto: string): string {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function responderFaq(pergunta: string): string {
  const texto = normalizar(pergunta);
  const entrada = ENTRADAS.find((e) =>
    e.palavras.some((p) => texto.includes(p)),
  );
  return entrada?.resposta ?? PADRAO;
}
