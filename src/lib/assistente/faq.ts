/** Plano B: respostas fixas quando a IA não está disponível. */

type Entrada = { palavras: string[]; resposta: string };

const EMERGENCIA =
  "Em emergência ou risco de vida, ligue para a Defesa Civil (199), os Bombeiros (193) ou o SAMU (192).";

const ENTRADAS: Entrada[] = [
  {
    palavras: ["emergencia", "socorro", "resgate", "risco de vida", "ilhad"],
    resposta: EMERGENCIA,
  },
  {
    palavras: ["remedio", "medicamento", "farmacia"],
    resposta:
      "Medicamentos não são recebidos de doadores nem de voluntários: eles são tratados exclusivamente pela Defesa Civil. Você pode ajudar com os outros itens da lista do que está faltando.",
  },
  {
    palavras: ["dinheiro", "pix", "transferencia", "deposito"],
    resposta:
      "A plataforma não recebe doações em dinheiro nem Pix. Você pode ajudar doando os itens da lista do que está faltando ou como voluntário.",
  },
  {
    palavras: ["roupa", "agasalho", "calcado", "sapato", "cobertor"],
    resposta:
      "Roupas e cobertores só quando aparecem na lista do que está faltando, com tamanho e tipo indicados. Leve peças limpas e em bom estado.",
  },
  {
    palavras: ["voluntari", "trabalhar", "ajudar com", "mao de obra", "tempo"],
    resposta:
      'Para ser voluntário, escolha uma tarefa com vagas na seção "Doar tempo", reserve a vaga e faça o check-in com o QR Code no local. Para atuar em campo, a Defesa Civil pede cadastro com nome e CPF.',
  },
  {
    palavras: ["onde", "entregar", "levar", "ponto de coleta", "endereco"],
    resposta:
      "As doações são entregues em pontos de coleta, não direto nos alojamentos. Ao reservar um item na lista, você recebe o endereço do ponto, um QR Code e um código para mostrar na entrega.",
  },
  {
    palavras: ["doar", "doacao", "comida", "alimento", "agua", "item"],
    resposta:
      "Veja a lista do que está faltando, escolha um item e reserve a quantidade que vai levar. Você recebe um QR Code e o endereço do ponto de coleta. Leve só o que está na lista: assim nada sobra e nada falta.",
  },
];

const PADRAO =
  "Você pode ajudar de duas formas: doando itens da lista do que está faltando (entregues em pontos de coleta) ou sendo voluntário numa tarefa com vagas. " +
  EMERGENCIA;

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
