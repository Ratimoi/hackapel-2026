import { Suspense } from "react";
import { ListaReservas, type ReservaTela } from "@/components/lista-reservas";
import { createClient } from "@/lib/supabase/server";
import { dia, dataCurta } from "@/lib/formato";

async function Reservas() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("reservas")
    .select(
      "id, quantidade, codigo, status, criado_em, expira_em, necessidade:necessidades(item, validade, local:locais(nome, tipo))",
    )
    .order("criado_em", { ascending: false });

  const reservas: ReservaTela[] = (data ?? []).map((r) => ({
    id: r.id,
    quantidade: r.quantidade,
    item: r.necessidade?.item ?? "item já atendido",
    codigo: r.codigo,
    status: r.status as ReservaTela["status"],
    localNome: r.necessidade?.local?.nome ?? "—",
    localTipo: r.necessidade?.local?.tipo ?? "",
    quando: dia(r.criado_em),
    // A reserva vale 2 h (expira_em); depois disso o saldo volta ao pedido.
    entregarAte: dataCurta(r.expira_em),
  }));

  return <ListaReservas reservas={reservas} />;
}

export default function ReservasPage() {
  return (
    <main className="flex flex-1 flex-col px-5 pb-5">
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-[16px] bg-white/60" />
        }
      >
        <Reservas />
      </Suspense>
    </main>
  );
}
