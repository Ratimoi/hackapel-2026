"use client";

import { useRef, useState } from "react";
import type {
  Mensagem,
  PedidoAssistente,
  RespostaAssistente,
} from "@/lib/assistente/tipos";
import { botaoCls, inputCls } from "@/components/ui";

type Item = Mensagem & { automatica?: boolean };

const SUGESTOES = ["Como doar?", "O que está faltando agora?"];

/** Chat do assistente (RF-17). Não guarda nada no navegador além da conversa aberta. */
export function Assistente() {
  const [aberto, setAberto] = useState(false);
  const [itens, setItens] = useState<Item[]>([]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const fim = useRef<HTMLDivElement>(null);

  async function enviar(pergunta: string) {
    const p = pergunta.trim();
    if (!p || enviando) return;
    setErro(null);
    setTexto("");
    setEnviando(true);
    const historico: Mensagem[] = itens
      .slice(-6)
      .map(({ papel, texto }) => ({ papel, texto }));
    setItens((v) => [...v, { papel: "usuario", texto: p }]);
    try {
      const corpo: PedidoAssistente = { pergunta: p, historico };
      const r = await fetch("/api/assistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      });
      if (r.status === 429) {
        setErro("Muitas perguntas seguidas. Tente de novo em um minuto.");
        return;
      }
      if (!r.ok) {
        setErro("Não consegui responder agora. Tente de novo.");
        return;
      }
      const dados = (await r.json()) as RespostaAssistente;
      setItens((v) => [
        ...v,
        {
          papel: "assistente",
          texto: dados.resposta,
          automatica: dados.fonte === "faq",
        },
      ]);
    } catch {
      setErro("Sem conexão com o assistente. Tente de novo.");
    } finally {
      setEnviando(false);
      setTimeout(() => fim.current?.scrollIntoView({ block: "end" }), 0);
    }
  }

  return (
    <div className="fixed top-[calc(var(--nav-h)+12px)] right-3 z-[1050] md:top-[92px] flex flex-col items-end gap-2">
      <button
        type="button"
        className={botaoCls}
        aria-expanded={aberto}
        aria-controls="painel-assistente"
        onClick={() => setAberto((v) => !v)}
      >
        {aberto ? "Fechar assistente" : "Perguntar ao assistente"}
      </button>

      {aberto && (
        <section
          id="painel-assistente"
          aria-label="Assistente"
          className="vidro flex max-h-[60dvh] w-[min(92vw,360px)] flex-col gap-3 rounded-3xl p-3.5"
        >
          <p className="text-xs text-texto">
            Respostas sobre doação e necessidades abertas. Não informe dados
            pessoais.
          </p>

          <div
            className="flex flex-1 flex-col gap-2 overflow-y-auto"
            aria-live="polite"
          >
            {itens.length === 0 &&
              SUGESTOES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="self-start rounded-full bg-white px-3 py-2 text-left text-sm"
                  onClick={() => enviar(s)}
                >
                  {s}
                </button>
              ))}
            {itens.map((m, i) => (
              <div
                key={i}
                className={
                  m.papel === "usuario"
                    ? "self-end rounded-2xl bg-azul px-3 py-2 text-sm text-white"
                    : "self-start rounded-2xl bg-white px-3 py-2 text-sm"
                }
              >
                <p className="whitespace-pre-line">{m.texto}</p>
                {m.automatica && (
                  <p className="mt-1 text-xs text-texto">Resposta automática</p>
                )}
              </div>
            ))}
            {enviando && <p className="text-xs text-texto">Pensando…</p>}
            {erro && (
              <p role="alert" className="text-sm text-vermelho-escuro">
                {erro}
              </p>
            )}
            <div ref={fim} />
          </div>

          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void enviar(texto);
            }}
          >
            <input
              className={`${inputCls} min-w-0 flex-1`}
              value={texto}
              maxLength={500}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Sua pergunta"
              aria-label="Sua pergunta"
            />
            <button
              type="submit"
              className={botaoCls}
              disabled={enviando || !texto.trim()}
            >
              Enviar
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
