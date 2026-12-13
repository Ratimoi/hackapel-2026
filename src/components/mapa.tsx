"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef } from "react";
import malha from "@/lib/geo/rio-grande-do-sul.json";
import type { FotoProxima } from "@/lib/foto-proxima";
import { pinDoTipo } from "./tipo-pin";

export type PontoMapa = {
  id: string;
  nome: string;
  tipo: string;
  fotoUrl: string | null;
  lat: number;
  lng: number;
  faltam: number;
};

// Pelotas, RS: centro inicial quando ainda não há pontos.
const CENTRO: L.LatLngTuple = [-31.7654, -52.3376];

// IBGE, malha estadual do Rio Grande do Sul (43). GeoJSON usa longitude primeiro.
const aneis = malha.features[0].geometry.coordinates.map((anel) =>
  anel.map(([lng, lat]): L.LatLngTuple => [lat, lng]),
);
const limites = L.latLngBounds(aneis.flat());

function dentroDoEstado(lat: number, lng: number) {
  if (!limites.contains([lat, lng])) return false;
  let dentro = false;
  for (const anel of aneis) {
    for (let i = 1; i < anel.length; i++) {
      const [y1, x1] = anel[i - 1];
      const [y2, x2] = anel[i];
      if (
        y1 > lat !== y2 > lat &&
        lng < x1 + ((lat - y1) * (x2 - x1)) / (y2 - y1)
      ) {
        dentro = !dentro;
      }
    }
  }
  return dentro;
}

// A letra do tipo continua visível quando a imagem não carrega.
function icone(p: PontoMapa, selecionado: boolean) {
  const { letra, cor } = pinDoTipo(p.tipo);
  const tam = selecionado ? 48 : 40;
  const el = document.createElement("div");
  el.textContent = letra;
  el.style.cssText = `position:relative;width:${tam}px;height:${tam}px;border-radius:50%;background:${cor};border:3px solid #fff;color:#fff;display:flex;align-items:center;justify-content:center;font:700 ${selecionado ? 16 : 14}px "DM Sans",sans-serif;box-shadow:${selecionado ? "0 0 0 8px rgba(15,111,219,.22),0 6px 16px rgba(30,45,70,.28)" : "0 6px 16px rgba(30,45,70,.28)"}`;
  if (p.fotoUrl) {
    const foto = document.createElement("img");
    foto.alt = "";
    foto.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover";
    foto.onerror = () => foto.remove();
    foto.src = p.fotoUrl;
    el.append(foto);
  }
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
  fotosProximas,
  selecionadoId,
  onSelecionar,
  className = "h-72 w-full rounded border border-zinc-300",
}: {
  pontos: PontoMapa[];
  fotosProximas: Record<string, FotoProxima>;
  selecionadoId?: string | null;
  onSelecionar?: (id: string) => void;
  className?: string;
}) {
  const pontosLocais = useMemo(
    () => pontos.filter((p) => dentroDoEstado(p.lat, p.lng)),
    [pontos],
  );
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
    const mapa = L.map(ref.current, {
      zoomControl: false,
    }).setView(CENTRO, 12);
    let ultimoCentro = mapa.getCenter();
    mapa.on("moveend", () => {
      const centro = mapa.getCenter();
      if (dentroDoEstado(centro.lat, centro.lng)) ultimoCentro = centro;
      else if (!centro.equals(ultimoCentro))
        mapa.panTo(ultimoCentro, { animate: false });
    });
    L.control.zoom({ position: "bottomright" }).addTo(mapa);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      noWrap: true,
      attribution: "© OpenStreetMap · Limite estadual: IBGE",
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
    if (!mapa || pontosLocais.length === 0) return;
    if (pontosLocais.length === 1)
      mapa.setView([pontosLocais[0].lat, pontosLocais[0].lng], 14);
    else
      mapa.fitBounds(
        pontosLocais.map((p) => [p.lat, p.lng] as L.LatLngTuple),
        { padding: [60, 60] },
      );
  }, [pontosLocais]);

  // Redesenha os pinos (o selecionado fica maior).
  useEffect(() => {
    const camada = camadaRef.current;
    if (!camada) return;
    camada.clearLayers();
    for (const p of pontos) {
      const proxima =
        !p.fotoUrl && p.tipo !== "alojamento"
          ? fotosProximas[`${p.lat},${p.lng}`]
          : undefined;
      L.marker([p.lat, p.lng], {
        icon: icone(
          { ...p, fotoUrl: p.fotoUrl ?? proxima?.url ?? null },
          p.id === selecionadoId,
        ),
        title: proxima
          ? `${p.nome} · Foto próxima · ${proxima.autor} · ${proxima.licenca}`
          : p.nome,
        keyboard: true,
      })
        .on("click", () => aoSelecionar.current?.(p.id))
        .addTo(camada);
    }
  }, [pontos, selecionadoId, fotosProximas]);

  // Centraliza no pino escolhido.
  useEffect(() => {
    const p = pontosLocais.find((x) => x.id === selecionadoId);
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
