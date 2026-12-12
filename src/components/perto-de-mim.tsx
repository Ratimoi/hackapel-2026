"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Pede a localização ao navegador e recarrega a lista ordenada por distância. */
export function PertoDeMim({
  ativo,
  rota = "/locais",
}: {
  ativo: boolean;
  rota?: string;
}) {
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
        router.push(`${rota}?lat=${lat}&lng=${lng}`);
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
          className="rounded-full bg-white px-3.5 py-2 text-[12.5px] font-semibold text-tinta shadow-[0_1px_4px_rgba(30,45,70,.14)] disabled:opacity-50"
        >
          {buscando ? "Buscando…" : "Ordenar por perto de mim"}
        </button>
        {ativo && (
          <button
            type="button"
            onClick={() => router.push(rota)}
            className="rounded-full px-3 py-2 text-[12.5px] font-medium text-azul"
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
