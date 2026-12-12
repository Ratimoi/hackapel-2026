"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";

// Leaflet usa `window`: só carrega no navegador.
const Mapa = dynamic(() => import("./mapa"), {
  ssr: false,
  loading: () => (
    <div className="h-full min-h-72 w-full animate-pulse bg-[#efebe3]" />
  ),
});

export function MapaLocais(props: ComponentProps<typeof Mapa>) {
  return <Mapa {...props} />;
}
