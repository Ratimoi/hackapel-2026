"use client";

import Link from "next/link";
import { useState } from "react";
import { Icone } from "./local-ui";

export type ReservaTela = {
  id: string;
  quantidade: number;
  item: string;
  codigo: string;
  status: "reservada" | "entregue" | "cancelada";
  localNome: string;
  localTipo: string;
  /** Já formatado no servidor, para não divergir do fuso do navegador. */
  quando: string;
  entregarAte: string | null;
};

const situacao: Record<string, { rotulo: string; cls: string }> = {
  reservada: {
    rotulo: "Aguardando entrega",
    cls: "bg-azul-claro text-azul-escuro",
  },
  entregue: { rotulo: "Confirmada", cls: "bg-verde-claro text-[#0a6b46]" },
  cancelada: { rotulo: "Cancelada por você", cls: "bg-[#ecedef] text-texto" },
};

function Tag({ status }: { status: string }) {
  const s = situacao[status];
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${s.cls}`}
    >
      {s.rotulo}
    </span>
  );
}

function Tabela({ linhas }: { linhas: ReservaTela[] }) {
  if (linhas.length === 0)
    return <p className="py-3 text-sm text-mudo">Nada por aqui ainda.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="text-left text-[11px] tracking-wider text-suave uppercase">
            {["Item", "Local", "Quando", "Situação"].map((h) => (
              <th
                key={h}
                className="border-b border-linha px-3 py-2.5 font-bold"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((r) => (
            <tr key={r.id} className="border-b border-linha last:border-0">
              <td className="px-3 py-2.5">
                <Link
                  href={`/reservas/${r.id}`}
                  className="flex items-center gap-2.5 font-semibold"
                >
                  <Icone tipo={r.localTipo} tamanho="sm" />
                  {r.quantidade} × {r.item}
                </Link>
              </td>
              <td className="px-3 py-2.5">{r.localNome}</td>
              <td className="px-3 py-2.5">{r.quando}</td>
              <td className="px-3 py-2.5">
                <Tag status={r.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ListaReservas({ reservas }: { reservas: ReservaTela[] }) {
  const [aba, setAba] = useState<"ativas" | "historico">("ativas");
  const ativas = reservas.filter((r) => r.status === "reservada");
  const historico = reservas.filter((r) => r.status !== "reservada");

  return (
    <div className="flex flex-1 flex-col gap-4">
      <section className="vidro flex flex-col gap-3.5 rounded-[28px] p-[22px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl leading-tight font-bold">Minhas reservas</h1>
          <div className="flex gap-0.5 rounded-[14px] bg-[rgba(120,120,128,.14)] p-[3px]">
            {(
              [
                ["ativas", `Ativas ${ativas.length}`],
                ["historico", "Histórico"],
              ] as const
            ).map(([id, rotulo]) => (
              <button
                key={id}
                type="button"
                aria-pressed={aba === id}
                onClick={() => setAba(id)}
                className={`rounded-[11px] px-4 py-2 text-[13px] ${
                  aba === id
                    ? "bg-white font-bold text-tinta shadow-[0_1px_4px_rgba(30,45,70,.14)]"
                    : "font-medium text-texto"
                }`}
              >
                {rotulo}
              </button>
            ))}
          </div>
        </div>

        {aba === "historico" ? (
          <Tabela linhas={historico} />
        ) : ativas.length === 0 ? (
          <p className="py-3 text-sm text-mudo">
            Você não tem reservas ativas.{" "}
            <Link
              href="/locais/o-que-falta"
              className="font-semibold text-azul"
            >
              Ver o que falta
            </Link>
          </p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {ativas.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/reservas/${r.id}`}
                  className="flex h-full flex-col gap-2.5 rounded-[22px] bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(30,45,70,.07)]"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="flex items-center gap-2.5">
                      <Icone tipo={r.localTipo} tamanho="sm" />
                      <b className="text-[15px]">
                        {r.quantidade} × {r.item}
                      </b>
                    </span>
                    <Tag status={r.status} />
                  </span>
                  <span className="text-xs text-mudo">
                    {r.localNome}
                    {r.entregarAte && ` · entregar até ${r.entregarAte}`}
                  </span>
                  <span className="flex items-center justify-between">
                    <span className="font-mono text-lg font-bold tracking-[0.14em]">
                      {r.codigo.slice(0, 3)} {r.codigo.slice(3)}
                    </span>
                    <span className="text-[13px] font-bold text-azul">
                      Mostrar QR ›
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {aba === "ativas" && (
        <section className="vidro flex flex-col gap-1.5 rounded-[28px] p-[22px]">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-bold">Recentes</h2>
            {historico.length > 5 && (
              <button
                type="button"
                onClick={() => setAba("historico")}
                className="text-[12.5px] font-semibold text-azul"
              >
                Ver histórico completo
              </button>
            )}
          </div>
          <Tabela linhas={historico.slice(0, 5)} />
        </section>
      )}
    </div>
  );
}
