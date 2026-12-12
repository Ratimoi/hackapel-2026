import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { alterarStatusNecessidade } from "../actions";
import { FormConfirmar, FormNecessidade, FormReservar } from "./painel";
import { Etiqueta, Progresso, botaoSecCls } from "@/components/ui";
import { getPerfil } from "@/lib/perfil";
import { ORIGEM, SELO, TIPO_LOCAL } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

async function Detalhe({ id }: { id: string }) {
  const supabase = await createClient();
  const { user, papel } = await getPerfil();

  const { data: local } = await supabase
    .from("locais")
    .select(
      "id, nome, tipo, endereco, lat, lng, foto_path, selo, origem, autor_nome, status, necessidades(id, item, meta, reservado, entregue, validade, status, origem)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!local) notFound();

  let coordena = papel === "defesa_civil";
  if (user && !coordena) {
    const { data } = await supabase
      .from("coordenadores_local")
      .select("local_id")
      .eq("local_id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    coordena = !!data;
  }

  const foto = local.foto_path
    ? supabase.storage.from("locais-fotos").getPublicUrl(local.foto_path).data
        .publicUrl
    : null;
  const necessidades = [...local.necessidades].sort(
    (a, b) => +new Date(a.validade) - +new Date(b.validade),
  );

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold">{local.nome}</h1>
        <p className="text-sm text-zinc-600">
          {TIPO_LOCAL[local.tipo]} · {local.endereco ?? "Localização no mapa"}
        </p>
        <p className="text-sm text-zinc-600">
          Informado por {local.autor_nome ?? "—"}
        </p>
        <div className="mt-1 flex flex-wrap gap-1">
          <Etiqueta>{SELO[local.selo]}</Etiqueta>
          <Etiqueta>{ORIGEM[local.origem]}</Etiqueta>
          {local.status !== "ativo" && (
            <Etiqueta>Local {local.status}</Etiqueta>
          )}
        </div>
      </div>

      {foto && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={foto}
          alt={`Foto de ${local.nome}`}
          className="w-full rounded"
        />
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">O que falta</h2>
        {necessidades.length === 0 && (
          <p className="text-sm">Nenhum pedido aberto neste local.</p>
        )}
        {necessidades.map((n) => {
          const saldo = n.meta - n.reservado - n.entregue;
          const ativa =
            n.status === "ativa" && new Date(n.validade) > new Date();
          return (
            <article key={n.id} className="rounded border border-zinc-300 p-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-medium">{n.item}</h3>
                <Etiqueta>{ORIGEM[n.origem]}</Etiqueta>
              </div>
              <Progresso meta={n.meta} entregue={n.entregue} />
              <p className="text-xs text-zinc-600">
                Vale até {new Date(n.validade).toLocaleString("pt-BR")}
                {n.status !== "ativa" && ` · ${n.status}`}
              </p>
              {ativa && user && papel && (
                <FormReservar necessidade={n.id} saldo={saldo} />
              )}
              {ativa && !user && (
                <Link
                  href="/login"
                  className="mt-2 inline-block text-sm underline"
                >
                  Entre para reservar
                </Link>
              )}
              {coordena && n.status !== "removida" && (
                <form action={alterarStatusNecessidade} className="mt-2">
                  <input type="hidden" name="id" value={n.id} />
                  <input
                    type="hidden"
                    name="status"
                    value={n.status === "ativa" ? "pausada" : "ativa"}
                  />
                  <button className={botaoSecCls}>
                    {n.status === "ativa"
                      ? "Já temos o suficiente (pausar)"
                      : "Retomar"}
                  </button>
                </form>
              )}
            </article>
          );
        })}
      </section>

      {coordena && (
        <section className="flex flex-col gap-6 rounded border border-zinc-300 p-3">
          <h2 className="text-lg font-medium">Coordenação do local</h2>
          <FormConfirmar />
          <FormNecessidade local={local.id} />
        </section>
      )}
    </>
  );
}

export default function LocalPage(props: PageProps<"/locais/[id]">) {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <Link href="/locais" className="text-sm underline">
        ← Todos os locais
      </Link>
      <Suspense fallback={<p className="text-sm">Carregando…</p>}>
        <Resolve params={props.params} />
      </Suspense>
    </main>
  );
}

async function Resolve({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Detalhe id={id} />;
}
