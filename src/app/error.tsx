"use client"; // Error boundaries precisam ser Client Components.

import { useEffect } from "react";
import { Pagina, botaoCls } from "@/components/ui";

// Textos: docs/TEXTOS.md, seção 3 (Estados das telas).
// Em produção o Next não repassa a mensagem do erro do servidor; só o digest.
export default function Erro({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Pagina
      titulo="Algo deu errado"
      subtitulo="Não conseguimos carregar agora. Tente de novo em instantes."
    >
      <button
        type="button"
        onClick={() => retry()}
        className={`${botaoCls} w-full`}
      >
        Tentar de novo
      </button>
    </Pagina>
  );
}
