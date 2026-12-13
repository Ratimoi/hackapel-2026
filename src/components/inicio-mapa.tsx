"use client";

import { inicialMaiuscula } from "@/lib/formato";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { buscarFotoProxima, type FotoProxima } from "@/lib/foto-proxima";
import { rotuloOrigem, TIPO_LOCAL } from "@/lib/rotulos";
import { AssistenteChat } from "./assistente-chat";
import { Icone, Selo } from "./local-ui";
import { MapaLocais } from "./mapa-lazy";
import { PertoDeMim } from "./perto-de-mim";
import type { PontoMapa } from "./mapa";

export type LocalTela = {
  id: string;
  nome: string;
  tipo: string;
  endereco: string | null;
  fotoUrl: string | null;
  lat: number | null;
  lng: number | null;
  selo: string;
  origem: string;
  fonte: string | null;
  verificado_em: string | null;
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

function principal(l: LocalTela) {
  return l.necessidades.find((n) => n.entregue < n.meta) ?? l.necessidades[0];
}

function FotoDoPonto({
  local,
  proxima,
}: {
  local: LocalTela;
  proxima?: FotoProxima;
}) {
  const [falhou, setFalhou] = useState(false);
  const [creditoAberto, setCreditoAberto] = useState(false);
  const creditoId = useId();
  const botao = useRef<HTMLButtonElement>(null);
  const url = local.fotoUrl ?? proxima?.url;
  if (!url || falhou) return <Icone tipo={local.tipo} tamanho="lg" />;

  const imagem = (
    <Image
      src={url}
      alt={proxima ? `Vista próxima de ${local.nome}` : `Foto de ${local.nome}`}
      width={88}
      height={88}
      unoptimized
      onError={() => setFalhou(true)}
      className="h-[88px] w-[88px] flex-none rounded-xl object-cover"
    />
  );
  if (!proxima) return imagem;

  return (
    <div
      className="relative flex-none"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setCreditoAberto(true);
      }}
      onPointerLeave={(e) => {
        if (
          e.pointerType === "mouse" &&
          !e.currentTarget.matches(":focus-within")
        )
          setCreditoAberto(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setCreditoAberto(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && creditoAberto) {
          botao.current?.focus();
          setCreditoAberto(false);
        }
      }}
    >
      <button
        ref={botao}
        type="button"
        aria-label={`Créditos da foto próxima de ${local.nome}`}
        aria-expanded={creditoAberto}
        aria-controls={creditoId}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) setCreditoAberto(true);
        }}
        onClick={() => setCreditoAberto((aberto) => !aberto)}
        className="block rounded-xl focus-visible:outline-2 focus-visible:outline-azul"
      >
        {imagem}
      </button>
      <div
        id={creditoId}
        hidden={!creditoAberto}
        className="absolute top-full left-0 z-10 w-52 pt-1"
      >
        <a
          href={proxima.pagina}
          target="_blank"
          rel="noreferrer"
          className="block rounded-xl bg-white p-3 text-xs text-azul underline shadow-lg"
        >
          Foto próxima · {proxima.autor} · {proxima.licenca}
        </a>
      </div>
    </div>
  );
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
  const [assistenteAberto, setAssistenteAberto] = useState(false);
  const [fotosProximas, setFotosProximas] = useState<
    Record<string, FotoProxima>
  >({});

  useEffect(() => {
    const controller = new AbortController();
    const consultadas = new Set<string>();
    async function carregar() {
      for (const local of locais) {
        if (
          local.fotoUrl ||
          local.tipo === "alojamento" ||
          local.lat === null ||
          local.lng === null
        )
          continue;
        const chave = `${local.lat},${local.lng}`;
        if (consultadas.has(chave)) continue;
        consultadas.add(chave);
        const foto = await buscarFotoProxima(
          local.lat,
          local.lng,
          controller.signal,
        );
        if (foto && !controller.signal.aborted) {
          setFotosProximas((anteriores) => ({ ...anteriores, [chave]: foto }));
        }
      }
    }
    // Se a API ficar indisponível, os pinos ainda funcionam com o ícone do tipo.
    void carregar().catch(() => {});
    return () => controller.abort();
  }, [locais]);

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
          nome: inicialMaiuscula(l.nome),
          tipo: l.tipo,
          fotoUrl: l.fotoUrl,
          lat: l.lat as number,
          lng: l.lng as number,
          faltam: l.necessidades.filter((n) => n.entregue < n.meta).length,
        })),
    [filtrados],
  );

  const selecionado = filtrados.find((l) => l.id === selecionadoId) ?? null;
  const fotoProxima =
    selecionado && !selecionado.fotoUrl && selecionado.tipo !== "alojamento"
      ? fotosProximas[`${selecionado.lat},${selecionado.lng}`]
      : undefined;
  const itemSel = selecionado ? principal(selecionado) : null;

  const chips: { id: Filtro; rotulo: string }[] = [
    { id: "todos", rotulo: "Todos" },
    { id: "urgente", rotulo: "Urgente" },
    { id: "confirmados", rotulo: "Confirmados" },
  ];

  return (
    <div className="relative -mt-[var(--nav-h)] h-dvh overflow-hidden bg-areia">
      <MapaLocais
        pontos={pontos}
        fotosProximas={fotosProximas}
        selecionadoId={selecionado?.id ?? null}
        onSelecionar={setSelecionadoId}
        className="absolute inset-0 z-0"
      />

      <aside className="entrada-suave vidro absolute inset-x-3 bottom-3 z-[1000] flex max-h-[45%] flex-col gap-3.5 overflow-y-auto overscroll-contain rounded-[16px] p-[18px] md:inset-x-auto md:top-[92px] md:bottom-5 md:left-5 md:max-h-none md:w-[340px] md:overflow-hidden">
        <div>
          <h2 className="text-lg font-bold">Como você quer ajudar?</h2>
          <Link
            href="/locais/o-que-falta"
            className="mt-2.5 flex min-h-11 items-center justify-center rounded-full bg-azul px-4 text-[13px] font-semibold text-white"
          >
            Doar itens
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setAssistenteAberto(true)}
          aria-expanded={assistenteAberto}
          className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-laranja-claro px-4 text-[13px] font-semibold text-laranja-escuro ring-1 ring-laranja/35 ring-inset hover:bg-laranja-escuro hover:text-white"
        >
          Como posso ajudar?
        </button>

        {/* DEC-14: quem foi atingido é levado ao ponto de coleta mais próximo. */}
        <Link
          href="/locais/preciso-de-ajuda"
          className="-my-1.5 flex min-h-11 shrink-0 items-center justify-center text-[13px] font-semibold text-vermelho-escuro underline-offset-2 hover:underline"
        >
          Preciso de ajuda
        </Link>

        <div className="relative shrink-0">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-mudo"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar locais, ruas ou itens"
            aria-label="Buscar locais, ruas ou itens"
            className="min-h-12 w-full rounded-[10px] border-0 bg-[rgba(120,120,128,.13)] pr-3.5 pl-11 text-sm text-tinta placeholder:text-mudo focus:ring-4 focus:ring-azul/15 focus:outline-none"
          />
        </div>

        <div className="-m-1.5 flex shrink-0 gap-2 overflow-x-auto p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {chips.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={filtro === c.id}
              onClick={() => setFiltro(c.id)}
              className={`flex min-h-9 items-center rounded-full px-4 py-1.5 text-[12.5px] whitespace-nowrap shadow-[0_1px_3px_rgba(30,45,70,.08)] ${
                filtro === c.id
                  ? "bg-tinta font-semibold text-white"
                  : "bg-white/80 font-medium text-texto"
              }`}
            >
              {c.rotulo} {contagem[c.id]}
            </button>
          ))}
        </div>

        <PertoDeMim ativo={porPerto} />

        <div className="flex shrink-0 items-baseline justify-between">
          <h2 className="text-[15px] font-bold">Precisam agora</h2>
          <Link
            href="/locais/o-que-falta"
            className="text-[12.5px] font-semibold text-azul"
          >
            Ver todos
          </Link>
        </div>
        <ul className="-mt-2 flex shrink-0 flex-col md:min-h-0 md:flex-1 md:shrink md:overflow-y-auto">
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
                      {inicialMaiuscula(l.nome)}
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
        <div className="entrada-suave vidro absolute inset-x-3 top-[calc(var(--nav-h)+16px)] z-[1000] flex flex-col gap-3 rounded-3xl p-3.5 md:inset-x-auto md:top-auto md:bottom-5 md:left-[372px] md:w-[300px]">
          <div className="flex items-center gap-3">
            <FotoDoPonto
              key={selecionado.fotoUrl ?? fotoProxima?.url ?? selecionado.id}
              local={selecionado}
              proxima={fotoProxima}
            />
            <div className="flex min-w-0 flex-col gap-1.5">
              <b className="text-[15px]">
                {inicialMaiuscula(selecionado.nome)}
              </b>
              {selecionado.endereco && (
                <span className="text-xs text-mudo">
                  {selecionado.endereco}
                </span>
              )}
              <span className="flex flex-wrap items-center gap-1.5">
                <Selo selo={selecionado.selo} />
                <span className="text-xs text-mudo">
                  {rotuloOrigem(selecionado)}
                </span>
              </span>
            </div>
          </div>
          {itemSel && (
            <div>
              <div className="mb-1.5 flex justify-between text-[13px] font-semibold">
                <span>{inicialMaiuscula(itemSel.item)}</span>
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
                  Faltam {Math.max(0, itemSel.meta - itemSel.entregue)}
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
      {assistenteAberto && (
        <AssistenteChat onFechar={() => setAssistenteAberto(false)} />
      )}
    </div>
  );
}
