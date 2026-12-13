"use client";

import { useState } from "react";
import { AssistenteChat } from "@/components/assistente-chat";

/** Botão flutuante do assistente no painel: perguntas de gestão (o que é mais urgente etc.). */
export function AssistenteDefesa() {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        className="fixed right-5 bottom-5 z-[1100] min-h-12 rounded-full bg-azul px-5 text-[14px] font-semibold text-white shadow-[0_6px_18px_rgba(30,45,70,.25)]"
      >
        {aberto ? "Fechar assistente" : "Perguntar à IA"}
      </button>
      {aberto && <AssistenteChat defesa onFechar={() => setAberto(false)} />}
    </>
  );
}
