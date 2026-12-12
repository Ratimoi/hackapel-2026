"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Pede a localização ao navegador e recarrega a lista ordenada por distância. */
export function PertoDeMim({ ativo }: { ativo: boolean }) {
  const router = useRouter();
  const [erro, setErro] = useState<string | null>(null);
  const [buscando, setBuscando] = useState(false);

  function usarLocalizacao() {
    setErro(null);
    if (!("geolocation" in navigator)) {
      setErro("Seu navegador não informa a localização.");
      return;
    }
    setBuscando(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Duas casas decimais (~1 km): suficiente para ordenar e evita guardar o ponto exato na URL.
        const lat = pos.coords.latitude.toFixed(2);
        const lng = pos.coords.longitude.toFixed(2);
        router.push(`/locais?lat=${lat}&lng=${lng}`);
        setBuscando(false);
      },
      () => {
        setErro(
          "Não foi possível obter a localização. Veja a lista por urgência.",
        );
        setBuscando(false);
      },
      { timeout: 10_000, maximumAge: 300_000 },
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={usarLocalizacao}
          disabled={buscando}
          className="rounded border border-zinc-400 px-3 py-2 text-sm font-medium"
        >
          {buscando ? "Buscando…" : "Ordenar por perto de mim"}
        </button>
        {ativo && (
          <button
            type="button"
            onClick={() => router.push("/locais")}
            className="rounded px-3 py-2 text-sm underline"
          >
            Por urgência
          </button>
        )}
      </div>
      {erro && (
        <p role="alert" className="text-sm text-red-700">
          {erro}
        </p>
      )}
    </div>
  );
}
