"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

export type PontoMapa = {
  id: string;
  nome: string;
  tipo: string;
  lat: number;
  lng: number;
  faltam: number;
};

// Pelotas, RS: centro inicial quando ainda não há pontos.
const CENTRO: L.LatLngTuple = [-31.7654, -52.3376];

export default function Mapa({ pontos }: { pontos: PontoMapa[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const mapa = L.map(ref.current, { scrollWheelZoom: false }).setView(
      CENTRO,
      12,
    );
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(mapa);

    const limites: L.LatLngTuple[] = [];
    for (const p of pontos) {
      // circleMarker evita os PNGs de ícone do Leaflet, que quebram com bundlers.
      const marcador = L.circleMarker([p.lat, p.lng], {
        radius: 11,
        color: "#111",
        weight: 2,
        fillColor: p.faltam > 0 ? "#059669" : "#a1a1aa",
        fillOpacity: 0.9,
      }).addTo(mapa);

      // Popup montado com nós de texto (sem HTML interpolado).
      const caixa = document.createElement("div");
      const titulo = document.createElement("strong");
      titulo.textContent = p.nome;
      const resumo = document.createElement("div");
      resumo.textContent = `${p.faltam} ${p.faltam === 1 ? "item falta" : "itens faltam"}`;
      const link = document.createElement("a");
      link.href = `/locais/${p.id}`;
      link.textContent = "Ver detalhes";
      link.style.textDecoration = "underline";
      caixa.append(titulo, resumo, link);
      marcador.bindPopup(caixa);
      limites.push([p.lat, p.lng]);
    }
    if (limites.length > 1) mapa.fitBounds(limites, { padding: [30, 30] });
    else if (limites.length === 1) mapa.setView(limites[0], 14);

    return () => {
      mapa.remove();
    };
  }, [pontos]);

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Mapa dos locais de ajuda"
      className="h-72 w-full rounded border border-zinc-300"
    />
  );
}
