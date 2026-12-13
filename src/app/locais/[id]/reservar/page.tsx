import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FormReservarItem } from "./form";
import { Icone, Selo } from "@/components/local-ui";
import { getPerfil } from "@/lib/perfil";
import { createClient } from "@/lib/supabase/server";
import { inicialMaiuscula, dataCurta, rotuloExpira } from "@/lib/formato";

// Fora do componente: a hora atual muda a cada requisição (a página é dinâmica).
const agoraMs = () => Date.now();

async function Reservar({
  id,
  necessidadeId,
}: {
  id: string;
  necessidadeId: string | undefined;
}) {
  const { user } = await getPerfil();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: n } = necessidadeId
    ? await supabase
        .from("necessidades")
        .select(
          "id, item, meta, reservado, entregue, validade, status, locais(id, nome, tipo, selo)",
        )
        .eq("id", necessidadeId)
        .eq("local_id", id)
        .maybeSingle()
    : { data: null };

  const voltar = (
    <Link
      href={`/locais/${id}`}
      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-azul"
    >
      ‹ Voltar ao local
    </Link>
  );

  const agora = agoraMs();
  const saldo = n ? n.meta - n.reservado - n.entregue : 0;
  const ativa = n && n.status === "ativa" && +new Date(n.validade) > agora;

  if (!n || !n.locais || !ativa || saldo <= 0)
    return (
      <div className="vidro flex w-full max-w-[560px] flex-col gap-3 rounded-[28px] p-[22px]">
        {voltar}
        <h1 className="text-xl font-bold">Este pedido não está disponível</h1>
        <p className="text-sm text-mudo">
          Ele pode ter expirado, sido pausado ou já estar todo reservado.
        </p>
      </div>
    );

  const local = n.locais;
  return (
    <div className="flex w-full max-w-[960px] flex-col gap-3">
      {voltar}
      <div className="flex flex-col gap-4 md:flex-row">
        <section className="vidro flex min-w-0 flex-1 flex-col gap-3.5 rounded-[28px] p-[22px]">
          <div className="flex items-center gap-3">
            <Icone tipo={local.tipo} tamanho="lg" />
            <div className="flex min-w-0 flex-col gap-1.5">
              <h1 className="text-[22px] leading-tight font-bold">
                {inicialMaiuscula(n.item)}
              </h1>
              <span className="text-xs text-mudo">
                {inicialMaiuscula(local.nome)}
              </span>
              <span>
                <Selo selo={local.selo} />
              </span>
            </div>
          </div>

          <div className="rounded-[22px] bg-white p-3.5 shadow-[0_2px_10px_rgba(30,45,70,.07)]">
            <div className="mb-1.5 flex justify-between text-[13px] font-semibold">
              <span>Andamento do pedido</span>
              <span>
                {n.entregue} de {n.meta}
              </span>
            </div>
            <div className="flex h-2 overflow-hidden rounded-full bg-black/10">
              <i
                className="block h-full bg-tinta"
                style={{
                  width: `${Math.min(100, (n.entregue / n.meta) * 100)}%`,
                }}
              />
              <i
                className="block h-full bg-azul opacity-45"
                style={{
                  width: `${Math.min(100, (n.reservado / n.meta) * 100)}%`,
                }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11.5px] text-mudo">
              <span>Barra escura: entregue · clara: reservado</span>
              <span>Faltam {saldo}</span>
            </div>
          </div>

          <p className="rounded-[18px] bg-amarelo-claro px-3.5 py-3 text-[12.5px] leading-snug text-amarelo-escuro">
            Este pedido expira em{" "}
            <b>{rotuloExpira(n.validade, agora).replace("Expira em ", "")}</b> (
            {dataCurta(n.validade)}). Entregue dentro desse prazo.
          </p>
        </section>

        <section className="vidro flex flex-col gap-3.5 rounded-[28px] p-[22px] md:w-[430px] md:flex-none">
          <h2 className="text-lg font-bold">Quanto você vai levar?</h2>
          <FormReservarItem
            necessidade={n.id}
            saldo={saldo}
            // A reserva vale 2 h (reservas.expira_em), ou menos se o pedido
            // vencer antes: o mesmo prazo que a página do QR mostra.
            entregarAte={dataCurta(
              new Date(Math.min(agora + 2 * 3600_000, +new Date(n.validade))),
            )}
          />
        </section>
      </div>
    </div>
  );
}

export default function ReservarPage(
  props: PageProps<"/locais/[id]/reservar">,
) {
  return (
    <main className="flex flex-1 items-start justify-center px-5 pb-5 md:items-center">
      <Suspense
        fallback={
          <div className="h-96 w-full max-w-[960px] animate-pulse rounded-[28px] bg-white/60" />
        }
      >
        <Resolve {...props} />
      </Suspense>
    </main>
  );
}

async function Resolve({
  params,
  searchParams,
}: PageProps<"/locais/[id]/reservar">) {
  const { id } = await params;
  const { n } = await searchParams;
  return (
    <Reservar id={id} necessidadeId={typeof n === "string" ? n : undefined} />
  );
}
