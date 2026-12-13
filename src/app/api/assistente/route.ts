import { gerarComGemini } from "@/lib/assistente/gemini";
import { criarLimitador } from "@/lib/assistente/limite";
import {
  buscarNecessidadesAtivas,
  buscarTarefasAbertas,
} from "@/lib/assistente/necessidades";
import { getPerfil } from "@/lib/perfil";
import {
  PedidoInvalido,
  responder,
  validarPedido,
} from "@/lib/assistente/responder";

// 10 perguntas por minuto por visitante, para proteger a cota gratuita.
const permitir = criarLimitador(10, 60_000);

/**
 * POST /api/assistente
 * Corpo: { pergunta: string, historico?: { papel: "usuario" | "assistente", texto: string }[] }
 * 200: { resposta: string, fonte: "ia" | "faq" }
 * 400 | 429: { erro: string }
 */
export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "desconhecido";
  if (!permitir(ip)) {
    return Response.json(
      { erro: "Muitas perguntas seguidas. Tente de novo em um minuto." },
      { status: 429 },
    );
  }

  let pedido;
  try {
    pedido = validarPedido(await request.json());
  } catch (erro) {
    const mensagem =
      erro instanceof PedidoInvalido ? erro.message : "JSON inválido.";
    return Response.json({ erro: mensagem }, { status: 400 });
  }

  // O modo Defesa Civil vem do papel na sessão, nunca do corpo da requisição.
  let defesa = false;
  try {
    defesa = (await getPerfil()).papel === "defesa_civil";
  } catch {
    // Sem sessão legível, segue como visitante.
  }

  const resultado = await responder(pedido, {
    gerar: gerarComGemini,
    // Os pedidos são públicos; com a lista inteira a IA responde por bairro.
    necessidades: () => buscarNecessidadesAtivas(60),
    tarefas: buscarTarefasAbertas,
    defesa,
  });
  return Response.json(resultado);
}
