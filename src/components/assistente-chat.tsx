"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Mensagem, RespostaAssistente } from "@/lib/assistente/tipos";

type Linha = Mensagem & { automatica?: boolean };

const SUGESTOES = [
  "Posso doar roupa?",
  "O que está faltando agora?",
  "Como posso ser voluntário?",
];

const SAUDACAO: Linha = {
  papel: "assistente",
  texto:
    "Olá! Posso ajudar a achar onde doar, o que está faltando e como ajudar. O que você precisa?",
};

const SUGESTOES_DEFESA = [
  "O que é mais urgente agora?",
  "Qual local precisa de mais coisa?",
  "O que vence nas próximas horas?",
];

const SAUDACAO_DEFESA: Linha = {
  papel: "assistente",
  texto:
    "Olá, Defesa Civil! Pergunte sobre os pedidos abertos: o que é mais urgente, o que vence logo e quais locais precisam de reforço.",
};

/** Conversa com o assistente (POST /api/assistente). Respostas são sugestão, nunca orientação oficial (DEC-03). */
export function AssistenteChat({
  onFechar,
  defesa = false,
}: {
  onFechar: () => void;
  /** Só muda a tela; o servidor confere o papel pela sessão. */
  defesa?: boolean;
}) {
  const [linhas, setLinhas] = useState<Linha[]>([
    defesa ? SAUDACAO_DEFESA : SAUDACAO,
  ]);
  const sugestoes = defesa ? SUGESTOES_DEFESA : SUGESTOES;
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fim.current?.scrollIntoView({ block: "end" });
  }, [linhas, enviando]);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && onFechar();
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [onFechar]);

  async function perguntar(pergunta: string) {
    const limpa = pergunta.trim();
    if (!limpa || enviando) return;
    setErro(null);
    setTexto("");
    // A saudação é só da tela: o histórico enviado começa na primeira pergunta.
    const historico: Mensagem[] = linhas
      .slice(1)
      .map(({ papel, texto }) => ({ papel, texto }));
    setLinhas((l) => [...l, { papel: "usuario", texto: limpa }]);
    setEnviando(true);
    try {
      const r = await fetch("/api/assistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pergunta: limpa, historico }),
      });
      const corpo = await r.json();
      if (!r.ok) {
        setErro(corpo.erro ?? "Não foi possível responder agora.");
        return;
      }
      const { resposta, fonte } = corpo as RespostaAssistente;
      setLinhas((l) => [
        ...l,
        { papel: "assistente", texto: resposta, automatica: fonte === "faq" },
      ]);
    } catch {
      setErro("Sem conexão. Tente de novo em instantes.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section
      aria-label="Assistente de ajuda"
      className={`entrada-suave vidro z-[1100] flex flex-col gap-3 rounded-[16px] p-4 md:inset-x-auto md:top-auto md:h-[520px] md:w-[380px] ${
        defesa
          ? "fixed inset-x-3 top-[calc(var(--nav-h)+12px)] bottom-3 md:right-5 md:bottom-24"
          : "absolute inset-x-3 top-[92px] bottom-3 md:right-20 md:bottom-5"
      }`}
    >
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-[17px] font-bold">
          {defesa ? "Pergunte sobre os pedidos" : "Como posso ajudar?"}
        </h2>
        <button
          type="button"
          onClick={onFechar}
          aria-label="Fechar assistente"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg shadow-[0_2px_6px_rgba(30,45,70,.12)]"
        >
          ×
        </button>
      </header>

      <div
        role="log"
        aria-live="polite"
        className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pr-1"
      >
        {linhas.map((l, i) => (
          <div
            key={i}
            className={`entrada-suave flex max-w-[88%] items-start gap-2 ${
              l.papel === "usuario" ? "self-end" : "self-start"
            }`}
          >
            {l.papel === "assistente" && (
              <Image
                src="/docilia-fenadoce.webp"
                width={36}
                height={36}
                alt="Assistente"
                className="shrink-0 rounded-full bg-azul-claro"
              />
            )}
            <div className="flex min-w-0 flex-col gap-1 break-words">
              <p
                className={`rounded-[10px] px-3.5 py-2.5 text-sm leading-snug whitespace-pre-line ${
                  l.papel === "usuario"
                    ? "bg-azul text-white"
                    : "bg-white text-tinta shadow-[0_2px_10px_rgba(30,45,70,.07)]"
                }`}
              >
                {l.texto}
              </p>
              {l.automatica && (
                <span className="px-1 text-[11px] text-mudo">
                  Resposta automática
                </span>
              )}
            </div>
          </div>
        ))}
        {enviando && (
          <p className="self-start rounded-[10px] bg-white px-3.5 py-2.5 text-sm text-mudo shadow-[0_2px_10px_rgba(30,45,70,.07)]">
            Pensando…
          </p>
        )}
        {linhas.length === 1 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {sugestoes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => perguntar(s)}
                className="rounded-full bg-white/80 px-3.5 py-[7px] text-[12.5px] font-medium text-texto shadow-[0_1px_3px_rgba(30,45,70,.08)]"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <div ref={fim} />
      </div>

      {erro && (
        <p role="alert" className="text-[12.5px] text-vermelho-escuro">
          {erro}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          perguntar(texto);
        }}
        className="flex gap-2"
      >
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          maxLength={500}
          placeholder="Escreva sua pergunta"
          aria-label="Sua pergunta"
          className="min-h-12 min-w-0 flex-1 rounded-[10px] border-0 bg-[rgba(120,120,128,.13)] px-3.5 text-sm text-tinta placeholder:text-mudo focus:ring-4 focus:ring-azul/15 focus:outline-none"
        />
        <button
          disabled={enviando || texto.trim() === ""}
          className="min-h-12 rounded-full bg-azul px-5 text-[14px] font-semibold text-white disabled:opacity-50"
        >
          Enviar
        </button>
      </form>
      <p className="text-center text-[11px] leading-snug text-mudo">
        Sugestões automáticas, não são orientação oficial. Em emergência, ligue
        199.
      </p>
    </section>
  );
}
