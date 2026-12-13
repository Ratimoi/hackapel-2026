"use client";

import { useSyncExternalStore } from "react";

function assinar(avisar: () => void) {
  window.addEventListener("online", avisar);
  window.addEventListener("offline", avisar);
  return () => {
    window.removeEventListener("online", avisar);
    window.removeEventListener("offline", avisar);
  };
}

/**
 * Estado "sem conexão" (docs/TEXTOS.md, seção 3). Usa os eventos do navegador:
 * no servidor e na hidratação considera "com conexão" e não mostra nada.
 */
export function AvisoConexao({
  texto = "Mostramos o que já estava carregado. Reservas e confirmações precisam de conexão por enquanto.",
}: {
  texto?: string;
}) {
  const online = useSyncExternalStore(
    assinar,
    () => navigator.onLine,
    () => true,
  );
  if (online) return null;
  return (
    <div
      role="status"
      className="rounded-2xl bg-laranja-claro px-4 py-3 text-sm text-laranja-escuro"
    >
      <p className="font-semibold">Você está sem internet</p>
      <p className="mt-0.5">{texto}</p>
    </div>
  );
}
