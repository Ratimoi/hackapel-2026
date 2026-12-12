"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ORIGEM, SELO, TIPO_LOCAL } from "@/lib/rotulos";
import { MapaLocais } from "./mapa-lazy";
import { PertoDeMim } from "./perto-de-mim";
import type { PontoMapa } from "./mapa";
import { pinDoTipo } from "./tipo-pin";

export type LocalTela = {
  id: string;
  nome: string;
  tipo: string;
  endereco: string | null;
  lat: number | null;
  lng: number | null;
  selo: string;
  origem: string;
  urgente: boolean;
  distanciaKm: number | null;
  necessidades: {
    id: string;
    item: string;
    meta: number;
    entregue: number;
    reservado: number;
  }[];
};

type Filtro = "todos" | "urgente" | "confirmados";

const seloCls: Record<string, string> = {
  informado: "bg-[#ecedef] text-texto",
  comunidade: "bg-azul-claro text-azul-escuro",
  defesa_civil: "bg-tinta text-white",
};

function Selo({ selo }: { selo: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${seloCls[selo] ?? seloCls.informado}`}
    >
      {SELO[selo] ?? selo}
    </span>
  );
}

function Icone({ tipo, grande }: { tipo: string; grande?: boolean }) {
  const { letra, cor } = pinDoTipo(tipo);
  return grande ? (
    <span
      className="flex h-14 w-14 flex-none items-center justify-center rounded-full text-[22px] font-bold text-white"
      style={{ background: cor }}
    >
      {letra}
    </span>
  ) : (
    <span
      className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-white text-[15px] font-bold shadow-[0_2px_6px_rgba(30,45,70,.12)]"
      style={{ color: cor }}
    >
      {letra}
    </span>
  );
}

function principal(l: LocalTela) {
  return l.necessidades.find((n) => n.entregue < n.meta) ?? l.necessidades[0];
}

export function InicioMapa({
  locais,
  porPerto,
}: {
  locais: LocalTela[];
  porPerto: boolean;
}) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);

  const contagem = useMemo(
    () => ({
      todos: locais.length,
      urgente: locais.filter((l) => l.urgente).length,
      confirmados: locais.filter((l) => l.selo !== "informado").length,
    }),
    [locais],
  );

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return locais.filter((l) => {
      if (filtro === "urgente" && !l.urgente) return false;
      if (filtro === "confirmados" && l.selo === "informado") return false;
      if (!termo) return true;
      return [l.nome, l.endereco ?? "", ...l.necessidades.map((n) => n.item)]
        .join(" ")
        .toLowerCase()
        .includes(termo);
    });
  }, [locais, busca, filtro]);

  const pontos = useMemo<PontoMapa[]>(
    () =>
      filtrados
        .filter((l) => l.lat !== null && l.lng !== null)
        .map((l) => ({
          id: l.id,
          nome: l.nome,
          tipo: l.tipo,
          lat: l.lat as number,
          lng: l.lng as number,
          faltam: l.necessidades.filter((n) => n.entregue < n.meta).length,
        })),
    [filtrados],
  );

  const selecionado = filtrados.find((l) => l.id === selecionadoId) ?? null;
  const itemSel = selecionado ? principal(selecionado) : null;

  const chips: { id: Filtro; rotulo: string }[] = [
    { id: "todos", rotulo: "Todos" },
    { id: "urgente", rotulo: "Urgente" },
    { id: "confirmados", rotulo: "Confirmados" },
  ];

  return (
    <div className="relative -mt-[76px] h-dvh overflow-hidden bg-[#efebe3]">
      <MapaLocais
        pontos={pontos}
        selecionadoId={selecionado?.id ?? null}
        onSelecionar={setSelecionadoId}
        className="absolute inset-0 z-0"
      />

      <aside className="vidro absolute inset-x-3 bottom-3 z-[1000] flex max-h-[45%] flex-col gap-3.5 overflow-hidden rounded-[28px] p-[18px] md:inset-x-auto md:top-[92px] md:bottom-5 md:left-5 md:max-h-none md:w-[340px]">
        <div>
          <h2 className="text-lg font-bold">Como você quer ajudar?</h2>
          <div className="mt-2.5 flex gap-2">
            <Link
              href="/locais"
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-azul px-4 text-[13px] font-semibold text-white"
            >
              Doar itens
            </Link>
            <span
              aria-disabled="true"
              title="Em breve"
              className="flex min-h-11 flex-1 cursor-default items-center justify-center gap-2 rounded-full bg-white px-4 text-[13px] font-semibold text-roxo opacity-60 shadow-[0_1px_4px_rgba(30,45,70,.14)]"
            >
              Doar tempo
            </span>
          </div>
        </div>

        <PertoDeMim ativo={porPerto} />

        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar locais, ruas ou itens"
          aria-label="Buscar locais, ruas ou itens"
          className="min-h-12 rounded-[14px] border-0 bg-[rgba(120,120,128,.13)] px-3.5 text-sm text-tinta placeholder:text-[#6b7178] focus:ring-4 focus:ring-azul/15 focus:outline-none"
        />

        <div className="flex gap-2 overflow-x-auto">
          {chips.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={filtro === c.id}
              onClick={() => setFiltro(c.id)}
              className={`rounded-full px-3.5 py-[7px] text-[12.5px] whitespace-nowrap shadow-[0_1px_3px_rgba(30,45,70,.08)] ${
                filtro === c.id
                  ? "bg-tinta font-semibold text-white"
                  : "bg-white/80 font-medium text-texto"
              }`}
            >
              {c.rotulo} {contagem[c.id]}
            </button>
          ))}
        </div>

        <h2 className="text-[15px] font-bold">Precisam agora</h2>
        <ul className="-mt-2 flex min-h-0 flex-1 flex-col overflow-y-auto">
          {filtrados.length === 0 && (
            <li className="py-3 text-sm text-mudo">
              {locais.length === 0
                ? "Nenhum pedido de ajuda aberto no momento."
                : "Nenhum local encontrado."}
            </li>
          )}
          {filtrados.map((l) => {
            const n = principal(l);
            return (
              <li key={l.id} className="border-t border-linha first:border-0">
                <button
                  type="button"
                  onClick={() => setSelecionadoId(l.id)}
                  aria-pressed={l.id === selecionado?.id}
                  className="flex w-full items-center gap-3 px-1 py-2.5 text-left"
                >
                  <Icone tipo={l.tipo} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">
                      {l.nome}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] text-mudo">
                      {TIPO_LOCAL[l.tipo] ?? l.tipo}
                      {n && ` · ${n.item} ${n.entregue}/${n.meta}`}
                      {l.distanciaKm !== null &&
                        ` · a ${l.distanciaKm.toFixed(1).replace(".", ",")} km`}
                      {l.urgente && " · urgente"}
                    </span>
                  </span>
                  <span className="text-xl leading-none text-suave">›</span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {selecionado && (
        <div className="vidro absolute inset-x-3 top-[92px] z-[1000] flex flex-col gap-3 rounded-3xl p-3.5 md:inset-x-auto md:top-auto md:bottom-5 md:left-[372px] md:w-[300px]">
          <div className="flex items-center gap-3">
            <Icone tipo={selecionado.tipo} grande />
            <div className="flex min-w-0 flex-col gap-1.5">
              <b className="text-[15px]">{selecionado.nome}</b>
              <span className="flex flex-wrap items-center gap-1.5">
                <Selo selo={selecionado.selo} />
                <span className="text-xs text-mudo">
                  {ORIGEM[selecionado.origem] ?? selecionado.origem}
                </span>
              </span>
            </div>
          </div>
          {itemSel && (
            <div>
              <div className="mb-1.5 flex justify-between text-[13px] font-semibold">
                <span>{itemSel.item}</span>
                <span>
                  {itemSel.entregue} de {itemSel.meta}
                </span>
              </div>
              <div className="flex h-2 overflow-hidden rounded-full bg-black/10">
                <i
                  className="block h-full bg-tinta"
                  style={{
                    width: `${Math.min(100, (itemSel.entregue / itemSel.meta) * 100)}%`,
                  }}
                />
                <i
                  className="block h-full bg-azul opacity-45"
                  style={{
                    width: `${Math.min(100, (itemSel.reservado / itemSel.meta) * 100)}%`,
                  }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[11.5px] text-mudo">
                <span>{itemSel.reservado} reservados</span>
                <span>
                  faltam {Math.max(0, itemSel.meta - itemSel.entregue)}
                </span>
              </div>
            </div>
          )}
          <Link
            href={`/locais/${selecionado.id}`}
            className="flex min-h-12 items-center justify-center rounded-full bg-azul px-5 text-[14.5px] font-semibold text-white"
          >
            Ver o que falta e reservar
          </Link>
        </div>
      )}
    </div>
  );
}
