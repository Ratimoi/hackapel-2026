import QRCode from "qrcode";
import Link from "next/link";
import { Suspense } from "react";
import { cancelarReserva } from "@/app/locais/actions";
import { Etiqueta, botaoSecCls } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";

async function Lista() {
  const supabase = await createClient();
  const { data: reservas } = await supabase
    .from("reservas")
    .select(
      "id, quantidade, codigo, status, criado_em, necessidade:necessidades(item, local:locais(id, nome, endereco))",
    )
    .order("criado_em", { ascending: false });

  if (!reservas?.length)
    return (
      <p className="text-sm">
        Você ainda não reservou nada.{" "}
        <Link href="/locais" className="underline">
          Ver onde ajudar
        </Link>
      </p>
    );

  const qrs = await Promise.all(
    reservas.map((r) =>
      r.status === "reservada"
        ? QRCode.toDataURL(r.codigo, { margin: 1, width: 220 })
        : null,
    ),
  );

  return (
    <ul className="flex flex-col gap-4">
      {reservas.map((r, i) => (
        <li key={r.id} className="rounded border border-zinc-300 p-3">
          <p className="font-medium">
            {r.quantidade} × {r.necessidade?.item ?? "item já atendido"}
          </p>
          <p className="text-sm text-zinc-600">
            {r.necessidade?.local
              ? `${r.necessidade.local.nome} · ${r.necessidade.local.endereco ?? "ver no local"}`
              : "—"}
          </p>
          <Etiqueta>{r.status}</Etiqueta>
          {qrs[i] && (
            <div className="mt-3 flex flex-col items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrs[i]}
                alt={`QR da reserva, código ${r.codigo}`}
                width={220}
                height={220}
              />
              <p className="text-2xl font-mono tracking-widest">{r.codigo}</p>
              <p className="text-xs text-zinc-600">
                Mostre o QR ou diga o código ao coordenador na entrega.
              </p>
              <form action={cancelarReserva}>
                <input type="hidden" name="reserva" value={r.id} />
                <button className={botaoSecCls}>Cancelar reserva</button>
              </form>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function ReservasPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-2xl font-semibold">Minhas reservas</h1>
      <Suspense fallback={<p className="text-sm">Carregando…</p>}>
        <Lista />
      </Suspense>
    </main>
  );
}
