"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { pinDoTipo } from "./tipo-pin";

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

// Pino redondo com a letra do tipo (C, R ou A) e a contagem do que falta.
// Montado com nós de texto (sem HTML interpolado).
function icone(p: PontoMapa, selecionado: boolean) {
  const { letra, cor } = pinDoTipo(p.tipo);
  const tam = selecionado ? 48 : 40;
  const el = document.createElement("div");
  el.textContent = letra;
  el.style.cssText = `position:relative;width:${tam}px;height:${tam}px;border-radius:50%;background:${cor};border:3px solid #fff;color:#fff;display:flex;align-items:center;justify-content:center;font:700 ${selecionado ? 16 : 14}px "DM Sans",sans-serif;box-shadow:${selecionado ? "0 0 0 8px rgba(15,111,219,.22),0 6px 16px rgba(30,45,70,.28)" : "0 6px 16px rgba(30,45,70,.28)"}`;
  if (p.faltam > 0) {
    const n = document.createElement("b");
    n.textContent = String(p.faltam);
    n.style.cssText =
      "position:absolute;right:-8px;top:-8px;min-width:18px;height:18px;padding:0 3px;border-radius:9px;background:#111;color:#fff;font-size:10px;display:flex;align-items:center;justify-content:center;border:2px solid #fff";
    el.append(n);
  }
  return L.divIcon({
    html: el,
    className: "",
    iconSize: [tam, tam],
    iconAnchor: [tam / 2, tam / 2],
  });
}

export default function Mapa({
  pontos,
  selecionadoId,
  onSelecionar,
  className = "h-72 w-full rounded border border-zinc-300",
}: {
  pontos: PontoMapa[];
  selecionadoId?: string | null;
  onSelecionar?: (id: string) => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapaRef = useRef<L.Map | null>(null);
  const camadaRef = useRef<L.LayerGroup | null>(null);
  const aoSelecionar = useRef(onSelecionar);

  useEffect(() => {
    aoSelecionar.current = onSelecionar;
  }, [onSelecionar]);

  // Cria o mapa uma única vez.
  useEffect(() => {
    if (!ref.current) return;
    const mapa = L.map(ref.current, { zoomControl: false }).setView(CENTRO, 12);
    L.control.zoom({ position: "bottomright" }).addTo(mapa);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(mapa);
    camadaRef.current = L.layerGroup().addTo(mapa);
    mapaRef.current = mapa;
    return () => {
      mapa.remove();
      mapaRef.current = null;
      camadaRef.current = null;
    };
  }, []);

  // Enquadra todos os pontos quando a lista muda.
  useEffect(() => {
    const mapa = mapaRef.current;
    if (!mapa || pontos.length === 0) return;
    if (pontos.length === 1) mapa.setView([pontos[0].lat, pontos[0].lng], 14);
    else
      mapa.fitBounds(
        pontos.map((p) => [p.lat, p.lng] as L.LatLngTuple),
        { padding: [60, 60] },
      );
  }, [pontos]);

  // Redesenha os pinos (o selecionado fica maior).
  useEffect(() => {
    const camada = camadaRef.current;
    if (!camada) return;
    camada.clearLayers();
    for (const p of pontos) {
      L.marker([p.lat, p.lng], {
        icon: icone(p, p.id === selecionadoId),
        title: p.nome,
        keyboard: true,
      })
        .on("click", () => aoSelecionar.current?.(p.id))
        .addTo(camada);
    }
  }, [pontos, selecionadoId]);

  // Centraliza no pino escolhido.
  useEffect(() => {
    const p = pontos.find((x) => x.id === selecionadoId);
    if (p && mapaRef.current) mapaRef.current.panTo([p.lat, p.lng]);
    // Só reage à troca de seleção, não a cada mudança da lista.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selecionadoId]);

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Mapa dos locais de ajuda"
      className={className}
    />
  );
}
