import { responderFaq } from "./faq";
import { montarInstrucao } from "./regras";
import type {
  TarefaResumo,
  Mensagem,
  NecessidadeResumo,
  PedidoAssistente,
  RespostaAssistente,
} from "./tipos";

export const LIMITE_PERGUNTA = 500;
export const LIMITE_HISTORICO = 6;

export class PedidoInvalido extends Error {}

/** Valida o corpo recebido pela rota. Lança PedidoInvalido. */
export function validarPedido(corpo: unknown): PedidoAssistente {
  if (typeof corpo !== "object" || corpo === null) {
    throw new PedidoInvalido("Corpo da requisição inválido.");
  }
  const { pergunta, historico } = corpo as Record<string, unknown>;

  if (typeof pergunta !== "string" || pergunta.trim() === "") {
    throw new PedidoInvalido("Escreva uma pergunta.");
  }
  if (pergunta.length > LIMITE_PERGUNTA) {
    throw new PedidoInvalido(
      `A pergunta pode ter no máximo ${LIMITE_PERGUNTA} caracteres.`,
    );
  }

  let mensagens: Mensagem[] = [];
  if (historico !== undefined) {
    if (!Array.isArray(historico)) {
      throw new PedidoInvalido("Histórico inválido.");
    }
    mensagens = historico.slice(-LIMITE_HISTORICO).map((m) => {
      const { papel, texto } = (m ?? {}) as Record<string, unknown>;
      if (
        (papel !== "usuario" && papel !== "assistente") ||
        typeof texto !== "string"
      ) {
        throw new PedidoInvalido("Histórico inválido.");
      }
      return { papel, texto: texto.slice(0, LIMITE_PERGUNTA * 2) };
    });
  }

  return { pergunta: pergunta.trim(), historico: mensagens };
}

/**
 * Logradouro seguido de número ("Rua Gomes Carneiro, 1200", "av. Bento n° 45").
 * Rua sem número (só a rua e o bairro) é pública pela DEC-14 e fica. Verbos e
 * preposições comuns encerram o nome da rua, para "rua X tem 20 vagas" não sumir.
 */
const ENDERECO_COM_NUMERO =
  /\b(?:rua|r\.|avenida|av\.?|travessa|tv\.|estrada|alameda|al\.|pra[çc]a|beco|rodovia|servid[ãa]o)\s+(?:(?!\s(?:tem|tinha|precisa|precisam|falta|faltam|com|h[áa]|para|pra|levo|levar|quer|querem)\s)[^\n,;]){2,60}?,?\s*(?:n(?:[º°o.]|úmero|umero)?\s*)?\d{1,5}\b/giu;

/** Remove CPF, telefone, e-mail, CEP e endereço com número antes de enviar texto a um serviço externo. */
export function ocultarDadosPessoais(texto: string): string {
  return texto
    .replace(ENDERECO_COM_NUMERO, "[endereço removido]")
    .replace(/(?<!\d)\d{5}-\d{3}(?!\d)/g, "[CEP removido]")
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[CPF removido]")
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[e-mail removido]")
    .replace(
      /(?<!\d)(\+?55\s?)?\(?\d{2}\)?\s?9\d{4}[-\s]?\d{4}(?!\d)/g,
      "[telefone removido]",
    )
    .replace(
      /(?<!\d)\(\d{2}\)\s?\d{4}[-\s]?\d{4}(?!\d)/g,
      "[telefone removido]",
    );
}

type Dependencias = {
  gerar: (instrucao: string, mensagens: Mensagem[]) => Promise<string>;
  necessidades: () => Promise<NecessidadeResumo[]>;
  /** Tarefas com vaga; opcional para os testes antigos. */
  tarefas?: () => Promise<TarefaResumo[]>;
  /** Quem pergunta é da Defesa Civil (conferido no servidor pela sessão). */
  defesa?: boolean;
};

/** Tenta a IA; em qualquer falha, responde pelo FAQ. Nunca lança. */
export async function responder(
  pedido: PedidoAssistente,
  deps: Dependencias,
): Promise<RespostaAssistente> {
  // Sem a lista do banco a IA ainda responde: a instrução manda não inventar itens.
  // As duas consultas correm juntas; cada uma pode falhar sem derrubar a outra.
  const [rNec, rTar] = await Promise.allSettled([
    deps.necessidades(),
    deps.tarefas ? deps.tarefas() : Promise.resolve(undefined),
  ]);
  const necessidades: NecessidadeResumo[] | null =
    rNec.status === "fulfilled" ? rNec.value : null;
  if (rNec.status === "rejected")
    console.warn("[assistente] consulta de necessidades indisponível");
  const tarefas: TarefaResumo[] | null | undefined =
    rTar.status === "fulfilled" ? rTar.value : null;
  if (rTar.status === "rejected")
    console.warn("[assistente] consulta de tarefas indisponível");

  try {
    const instrucao = montarInstrucao(necessidades, deps.defesa, tarefas);
    const conversa: Mensagem[] = [
      ...(pedido.historico ?? []),
      { papel: "usuario", texto: pedido.pergunta },
    ];
    const mensagens = conversa.map((m) => ({
      ...m,
      texto: ocultarDadosPessoais(m.texto),
    }));

    const resposta = await deps.gerar(instrucao, mensagens);
    return { resposta, fonte: "ia" };
  } catch {
    console.warn("[assistente] usando FAQ");
    return { resposta: responderFaq(pedido.pergunta), fonte: "faq" };
  }
}
