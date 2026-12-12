"use client";

import dynamic from "next/dynamic";
import type { PontoMapa } from "./mapa";

// Leaflet usa `window`: só carrega no navegador.
const Mapa = dynamic(() => import("./mapa"), {
  ssr: false,
  loading: () => (
    <div className="h-72 w-full animate-pulse rounded bg-zinc-100" />
  ),
});

export function MapaLocais({ pontos }: { pontos: PontoMapa[] }) {
  return <Mapa pontos={pontos} />;
}
