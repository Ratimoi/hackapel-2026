// Só pode ser importado no servidor: lê GEMINI_API_KEY.
import type { Mensagem } from "./tipos";

const MODELO_PADRAO = "gemini-3.5-flash-lite";
const TIMEOUT_MS = 10_000;

/** Chama a API do Gemini. Lança erro em falha; quem chama decide o plano B. */
export async function gerarComGemini(
  instrucao: string,
  mensagens: Mensagem[],
): Promise<string> {
  const chave = process.env.GEMINI_API_KEY;
  if (!chave) throw new Error("GEMINI_API_KEY não configurada");
  const modelo = process.env.GEMINI_MODEL || MODELO_PADRAO;

  const resposta = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": chave },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instrucao }] },
        contents: mensagens.map((m) => ({
          role: m.papel === "usuario" ? "user" : "model",
          parts: [{ text: m.texto }],
        })),
        generationConfig: { temperature: 0.3, maxOutputTokens: 400 },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    },
  );

  if (!resposta.ok) throw new Error(`Gemini respondeu ${resposta.status}`);

  const dados = (await resposta.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const texto = dados.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();
  if (!texto) throw new Error("Gemini não devolveu texto");
  return texto;
}
