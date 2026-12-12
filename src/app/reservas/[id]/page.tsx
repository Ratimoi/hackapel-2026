import QRCode from "qrcode";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { cancelarReserva } from "@/app/locais/actions";
import { BotaoImprimir } from "@/components/botao-imprimir";
import { Selo } from "@/components/local-ui";
import { createClient } from "@/lib/supabase/server";

const dataCurta = new Intl.DateTimeFormat("pt-BR", {
  weekday: "short",
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

function Passos({ status }: { status: string }) {
  const entregue = status === "entregue";
  const bolinha = (cls: string) =>
    `flex h-5 w-5 items-center justify-center rounded-full text-[11px] text-white ${cls}`;
  return (
    <div className="flex items-center gap-1.5 text-[11.5px] text-mudo">
      <span className="flex items-center gap-1.5 font-semibold text-tinta">
        <i className={bolinha("bg-verde not-italic")}>✓</i>Reservado
      </span>
      <span className={`h-0.5 min-w-2 flex-1 bg-verde`} />
      <span className={`flex items-center gap-1.5 font-semibold text-tinta`}>
        <i
          className={bolinha(
            entregue ? "bg-verde not-italic" : "bg-azul not-italic",
          )}
        >
          {entregue ? "✓" : "2"}
        </i>
        Entregar no local
      </span>
      <span
        className={`h-0.5 min-w-2 flex-1 ${entregue ? "bg-verde" : "bg-[#d9dce0]"}`}
      />
      <span
        className={`flex items-center gap-1.5 font-semibold ${entregue ? "text-tinta" : ""}`}
      >
        <i
          className={bolinha(
            entregue ? "bg-verde not-italic" : "bg-[#d9dce0] not-italic",
          )}
        >
          {entregue ? "✓" : "3"}
        </i>
        Confirmado por QR
      </span>
    </div>
  );
}

async function Reserva({ id }: { id: string }) {
  const supabase = await createClient();
  const { data: r } = await supabase
    .from("reservas")
    .select(
      "id, quantidade, codigo, status, necessidade:necessidades(item, validade, local:locais(id, nome, endereco, selo))",
    )
    .eq("id", id)
    .maybeSingle();
  if (!r) notFound();

  const item = r.necessidade?.item ?? "item já atendido";
  const local = r.necessidade?.local;
  const aberta = r.status === "reservada";
  const qr = aberta
    ? await QRCode.toDataURL(r.codigo, { margin: 1, width: 260 })
    : null;
  const botaoCls =
    "flex min-h-12 flex-1 items-center justify-center rounded-full px-5 text-[14.5px] font-semibold";

  return (
    <div className="flex w-full max-w-[1000px] flex-col gap-4 md:flex-row">
      <section className="vidro flex min-w-0 flex-1 flex-col gap-4 rounded-[28px] p-[22px]">
        <Link
          href="/reservas"
          className="inline-flex text-[13px] font-semibold text-azul"
        >
          ‹ Minhas reservas
        </Link>
        <div>
          <h1 className="text-2xl leading-tight font-bold">
            {aberta
              ? "Reserva confirmada"
              : r.status === "entregue"
                ? "Entrega confirmada"
                : "Reserva cancelada"}
          </h1>
          <p className="mt-0.5 text-sm text-mudo">
            {r.quantidade} × {item}
            {local && ` · ${local.nome}`}
          </p>
        </div>

        {r.status !== "cancelada" && <Passos status={r.status} />}

        <div className="flex flex-col gap-2 rounded-[22px] bg-white p-3.5 shadow-[0_2px_10px_rgba(30,45,70,.07)]">
          <div className="flex items-start justify-between gap-2">
            <span className="flex flex-col">
              <b>
                {r.quantidade} × {item}
              </b>
              {local && (
                <span className="text-xs text-mudo">
                  {local.endereco ?? "Endereço no local"}
                </span>
              )}
            </span>
            {local && <Selo selo={local.selo} />}
          </div>
          {aberta && r.necessidade && (
            <span className="text-xs text-mudo">
              Entregar até {dataCurta.format(new Date(r.necessidade.validade))}
            </span>
          )}
        </div>

        {aberta && (
          <div className="flex gap-2 print:hidden">
            <BotaoImprimir
              className={`${botaoCls} bg-azul text-white hover:bg-azul-escuro`}
            />
            <form action={cancelarReserva} className="flex flex-1">
              <input type="hidden" name="reserva" value={r.id} />
              <input type="hidden" name="destino" value="lista" />
              <button
                className={`${botaoCls} w-full bg-white text-vermelho-escuro shadow-[inset_0_0_0_1.5px_rgba(180,35,24,.35)]`}
              >
                Cancelar reserva
              </button>
            </form>
          </div>
        )}
      </section>

      {aberta && qr && (
        <section className="vidro flex flex-col items-center gap-3 rounded-[28px] p-[22px] text-center md:w-[380px] md:flex-none">
          <b className="text-[15px]">Mostre a quem recebe no local</b>
          <div className="rounded-[20px] bg-papel p-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qr}
              alt={`QR da reserva, código ${r.codigo}`}
              width={260}
              height={260}
            />
          </div>
          <span className="text-xs text-mudo">Código de 6 dígitos</span>
          <span className="font-mono text-[34px] font-bold tracking-[0.14em]">
            {r.codigo.slice(0, 3)} {r.codigo.slice(3)}
          </span>
          <p className="text-xs text-mudo">
            Sem câmera, quem recebe digita o código.
          </p>
        </section>
      )}
    </div>
  );
}

export default function ReservaPage(props: PageProps<"/reservas/[id]">) {
  return (
    <main className="flex flex-1 items-start justify-center px-5 pb-5 md:items-center">
      <Suspense
        fallback={
          <div className="h-96 w-full max-w-[1000px] animate-pulse rounded-[28px] bg-white/60" />
        }
      >
        <Resolve params={props.params} />
      </Suspense>
    </main>
  );
}

async function Resolve({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Reserva id={id} />;
}
