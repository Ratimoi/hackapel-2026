"use client";

import { inicialMaiuscula } from "@/lib/formato";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Icone, Selo } from "./local-ui";
import { PertoDeMim } from "./perto-de-mim";
import { Segmentado } from "./segmentado";

export type PedidoTela = {
  id: string;
  item: string;
  meta: number;
  entregue: number;
  reservado: number;
  saldo: number;
  urgente: boolean;
  expira: string;
  /** por que tem esta prioridade (só explica; a ordem vem do banco) */
  motivo: string;
  /** null quando faltam dados */
  nivel: "alta" | "media" | "baixa" | null;
  distanciaKm: number | null;
  localId: string;
  localNome: string;
  localTipo: string;
  selo: string;
};

type Ordem = "urgencia" | "distancia";

const km = (v: number) => `${v.toFixed(1).replace(".", ",")} km`;

export function ListaFalta({
  pedidos,
  porPerto,
  atualizadoEm,
}: {
  pedidos: PedidoTela[];
  porPerto: boolean;
  /** hora em que o servidor leu os dados (Pelotas), para saber se a lista está velha */
  atualizadoEm: string;
}) {
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("urgencia");
  const [soConfirmados, setSoConfirmados] = useState(false);

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const filtrados = pedidos.filter((p) => {
      if (soConfirmados && p.selo === "informado") return false;
      if (!termo) return true;
      return `${p.item} ${p.localNome}`.toLowerCase().includes(termo);
    });
    // "Urgência" mantém a ordem do banco; "Distância" reordena pelo mais perto.
    if (ordem === "distancia")
      filtrados.sort(
        (a, b) => (a.distanciaKm ?? Infinity) - (b.distanciaKm ?? Infinity),
      );
    return filtrados;
  }, [pedidos, busca, ordem, soConfirmados]);

  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pb-5 md:min-h-0 md:flex-row">
      <aside className="vidro flex flex-col gap-3.5 rounded-[16px] p-[22px] md:w-[290px] md:flex-none">
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar item ou local"
          aria-label="Buscar item ou local"
          className="min-h-12 rounded-[10px] border-0 bg-[rgba(120,120,128,.13)] px-3.5 text-sm text-tinta placeholder:text-mudo focus:ring-4 focus:ring-azul/15 focus:outline-none"
        />

        <div className="flex flex-col gap-2">
          <b className="text-xs tracking-wider text-mudo">ORDENAR POR</b>
          <Segmentado
            compacto
            valor={ordem}
            onChange={setOrdem}
            opcoes={[
              { id: "urgencia", rotulo: "Urgência" },
              { id: "distancia", rotulo: "Distância", desabilitada: !porPerto },
            ]}
          />
          {!porPerto && <PertoDeMim ativo={false} rota="/locais/o-que-falta" />}
        </div>

        <label className="flex items-center justify-between gap-3 text-[13.5px]">
          Só locais confirmados
          <input
            type="checkbox"
            role="switch"
            checked={soConfirmados}
            onChange={(e) => setSoConfirmados(e.target.checked)}
            className="h-7 w-[46px] cursor-pointer appearance-none rounded-full bg-[#c9cdd2] checked:bg-verde"
            style={{
              backgroundImage:
                "radial-gradient(circle at center, #fff 10px, transparent 11px)",
              backgroundSize: "28px 28px",
              backgroundRepeat: "no-repeat",
              backgroundPosition: soConfirmados ? "100% center" : "0% center",
            }}
          />
        </label>

        <p className="mt-auto rounded-[10px] bg-azul-claro px-3.5 py-3 text-xs leading-snug text-azul-escuro">
          Itens que já atingiram a meta saem da lista sozinhos.
        </p>
      </aside>

      <section
        aria-label="Pedidos de itens"
        tabIndex={0}
        className="vidro flex min-w-0 flex-1 flex-col gap-3 rounded-[16px] p-[22px] md:min-h-0 md:overflow-y-auto md:overscroll-contain"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl leading-tight font-bold">
              O que falta agora
            </h1>
            <p className="mt-0.5 text-xs text-mudo">
              {lista.length}{" "}
              {lista.length === 1 ? "pedido ativo" : "pedidos ativos"}
              {" em Pelotas, RS"} · dados das {atualizadoEm}
            </p>
          </div>
          <Link
            href="/"
            className="rounded-full bg-tinta px-3.5 py-[7px] text-[12.5px] font-semibold whitespace-nowrap text-white"
          >
            Ver no mapa
          </Link>
        </div>

        {lista.length === 0 ? (
          <p className="py-6 text-sm text-mudo">
            {pedidos.length === 0
              ? "Nenhum pedido de ajuda aberto no momento."
              : "Nenhum pedido encontrado com esses filtros."}
          </p>
        ) : (
          <ul className="grid gap-2.5 md:grid-cols-2">
            {lista.map((p) => {
              const entreguePct = Math.min(100, (p.entregue / p.meta) * 100);
              const reservadoPct = Math.min(100, (p.reservado / p.meta) * 100);
              return (
                <li key={p.id}>
                  <Link
                    href={`/locais/${p.localId}`}
                    className="flex h-full flex-col gap-2 rounded-[16px] bg-white px-3.5 py-3 shadow-[0_2px_10px_rgba(30,45,70,.07)]"
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icone tipo={p.localTipo} tamanho="sm" />
                        <span className="flex min-w-0 flex-col">
                          <b className="text-sm">{inicialMaiuscula(p.item)}</b>
                          <span className="text-[11.5px] text-mudo">
                            {inicialMaiuscula(p.localNome)}
                            {p.distanciaKm !== null &&
                              ` · ${km(p.distanciaKm)}`}
                          </span>
                        </span>
                      </span>
                      <Selo selo={p.selo} />
                    </span>
                    <span className="block">
                      <span className="mb-1 flex justify-between text-[13px] text-mudo">
                        <span>
                          {p.entregue} de {p.meta}
                        </span>
                        <span>Faltam {p.saldo}</span>
                      </span>
                      <span
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={p.meta}
                        aria-valuenow={p.entregue}
                        className="flex h-2 overflow-hidden rounded-full bg-black/10"
                      >
                        <i
                          className="block h-full bg-tinta"
                          style={{ width: `${entreguePct}%` }}
                        />
                        <i
                          className="block h-full bg-azul opacity-45"
                          style={{ width: `${reservadoPct}%` }}
                        />
                      </span>
                    </span>
                    <span className="text-[12px] leading-snug text-texto/80">
                      {p.nivel && (
                        <b className="mr-1.5 rounded-full bg-[#ecedef] px-2 py-0.5 text-[11px] uppercase">
                          Prioridade {p.nivel === "media" ? "média" : p.nivel}
                        </b>
                      )}
                      {p.motivo}
                    </span>
                    <span className="flex items-center justify-between">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          p.urgente
                            ? "bg-vermelho-claro text-vermelho-escuro"
                            : "bg-[#ecedef] text-texto"
                        }`}
                      >
                        {p.urgente
                          ? `Urgente · ${p.expira.charAt(0).toLowerCase()}${p.expira.slice(1)}`
                          : p.expira}
                      </span>
                      <span className="text-[13px] font-bold text-azul">
                        Reservar ›
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
