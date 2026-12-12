import QRCode from "qrcode";
import Link from "next/link";
import { Suspense } from "react";
import { cancelarReserva } from "@/app/locais/actions";
import {
  Pagina,
  Pilula,
  Vazio,
  botaoCls,
  botaoSecCls,
  cartaoCls,
} from "@/components/ui";
import { agora as instante, dataHora, prazo } from "@/lib/formato";
import { STATUS_RESERVA } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

async function Lista() {
  const supabase = await createClient();
  const { data: reservas } = await supabase
    .from("reservas")
    .select(
      "id, quantidade, codigo, status, criado_em, expira_em, necessidade:necessidades(item, local:locais(id, nome, endereco))",
    )
    .order("criado_em", { ascending: false });

  if (!reservas?.length)
    return (
      <Vazio titulo="Você ainda não reservou nada.">
        Escolha um pedido no mapa e reserve a quantidade que vai levar.
        <div className="mt-4">
          <Link href="/locais" className={botaoCls}>
            Ver onde ajudar
          </Link>
        </div>
      </Vazio>
    );

  const agora = instante();
  const qrs = await Promise.all(
    reservas.map((r) =>
      r.status === "reservada" && +new Date(r.expira_em) > agora
        ? QRCode.toDataURL(r.codigo, { margin: 1, width: 240 })
        : null,
    ),
  );

  return (
    <ul className="flex flex-col gap-3">
      {reservas.map((r, i) => {
        const vencida =
          r.status === "reservada" && +new Date(r.expira_em) <= agora;
        const tom =
          r.status === "entregue"
            ? "verde"
            : r.status === "cancelada" || vencida
              ? "cinza"
              : "azul";
        return (
          <li key={r.id} className={`${cartaoCls} p-4`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-base font-semibold text-tinta">
                  {r.quantidade} × {r.necessidade?.item ?? "item já atendido"}
                </p>
                {r.necessidade?.local && (
                  <Link
                    href={`/locais/${r.necessidade.local.id}`}
                    className="text-sm text-azul hover:underline"
                  >
                    {r.necessidade.local.nome}
                  </Link>
                )}
                <p className="text-sm text-mudo">
                  {r.necessidade?.local?.endereco ?? "ver no local"}
                </p>
              </div>
              <Pilula tom={tom}>
                {vencida ? "Vencida" : STATUS_RESERVA[r.status]}
              </Pilula>
            </div>
            {qrs[i] && (
              <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl bg-papel p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrs[i]}
                  alt={`QR da reserva. Código ${r.codigo.split("").join(" ")}`}
                  width={240}
                  height={240}
                  className="rounded-xl bg-white"
                />
                <p
                  className="font-mono text-3xl font-bold tracking-[0.25em] text-tinta"
                  aria-label={`Código ${r.codigo.split("").join(" ")}`}
                >
                  {r.codigo}
                </p>
                <p className="text-center text-xs text-mudo">
                  Mostre o QR ou diga o código ao coordenador. Vale{" "}
                  {prazo(r.expira_em, agora)} (até {dataHora(r.expira_em)}).
                </p>
                <form action={cancelarReserva}>
                  <input type="hidden" name="reserva" value={r.id} />
                  <button className={botaoSecCls}>Cancelar reserva</button>
                </form>
              </div>
            )}
            {vencida && (
              <p className="mt-3 text-sm text-mudo">
                O prazo acabou e o saldo voltou para o pedido. Reserve de novo
                se ainda quiser ajudar.
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function ReservasPage() {
  return (
    <Pagina
      titulo="Minhas reservas"
      subtitulo="Leve o item ao local e mostre o QR na entrega."
    >
      <Suspense
        fallback={
          <div className="h-40 animate-pulse rounded-[22px] bg-white" />
        }
      >
        <Lista />
      </Suspense>
    </Pagina>
  );
}
