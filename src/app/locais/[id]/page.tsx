import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { alterarStatusNecessidade } from "../actions";
import { FormConfirmar, FormNecessidade, FormReservar } from "./painel";
import {
  Etiqueta,
  Pagina,
  Pilula,
  Progresso,
  Vazio,
  botaoCls,
  botaoSecCls,
  cartaoCls,
} from "@/components/ui";
import { agora as instante, dataHora, prazo } from "@/lib/formato";
import { getPerfil } from "@/lib/perfil";
import { ORIGEM, SELO, TIPO_LOCAL } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

async function Detalhe({ id }: { id: string }) {
  const supabase = await createClient();
  const { user, papel } = await getPerfil();

  const { data: local } = await supabase
    .from("locais")
    .select(
      "id, nome, tipo, endereco, lat, lng, foto_path, selo, origem, fonte, verificado_em, autor_nome, status, necessidades(id, item, meta, reservado, entregue, validade, status, origem, urgente)",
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
  const agora = instante();
  const necessidades = [...local.necessidades].sort(
    (a, b) =>
      Number(b.urgente) - Number(a.urgente) ||
      +new Date(a.validade) - +new Date(b.validade),
  );
  const rota =
    local.lat !== null && local.lng !== null
      ? `https://www.google.com/maps/dir/?api=1&destination=${local.lat},${local.lng}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(local.endereco ?? local.nome)}`;

  return (
    <>
      {foto && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={foto}
          alt={`Foto de ${local.nome}`}
          className="aspect-[16/9] w-full rounded-[22px] object-cover shadow-[0_2px_10px_rgba(30,45,70,.07)]"
        />
      )}

      <div className={cartaoCls}>
        <h2 className="text-xl font-bold text-tinta">{local.nome}</h2>
        <p className="text-sm text-mudo">
          {TIPO_LOCAL[local.tipo]} · {local.endereco ?? "Localização no mapa"}
        </p>
        <p className="text-sm text-mudo">
          Informado por {local.autor_nome ?? "—"}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Pilula
            tom={
              local.selo === "defesa_civil"
                ? "verde"
                : local.selo === "comunidade"
                  ? "azul"
                  : "cinza"
            }
          >
            {SELO[local.selo]}
          </Pilula>
          <Pilula tom={local.origem === "real" ? "verde" : "laranja"}>
            {ORIGEM[local.origem]}
          </Pilula>
          {local.status !== "ativo" && (
            <Pilula tom="vermelho">Local {local.status}</Pilula>
          )}
        </div>
        {local.origem === "real" && local.fonte && local.verificado_em && (
          <p className="mt-2 text-xs text-mudo">
            Fonte: {local.fonte} · verificado em {dataHora(local.verificado_em)}
          </p>
        )}
        <a
          href={rota}
          target="_blank"
          rel="noopener noreferrer"
          className={`${botaoSecCls} mt-3 w-full`}
        >
          Como chegar
        </a>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold text-tinta">O que falta</h2>
        {necessidades.length === 0 && (
          <Vazio titulo="Nenhum pedido aberto neste local." />
        )}
        {necessidades.map((n) => {
          const saldo = n.meta - n.reservado - n.entregue;
          const ativa =
            n.status === "ativa" && new Date(n.validade).getTime() > agora;
          return (
            <article key={n.id} className={cartaoCls}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-tinta">{n.item}</h3>
                <div className="flex flex-wrap justify-end gap-1">
                  {n.urgente && ativa && (
                    <Pilula tom="vermelho">Urgente</Pilula>
                  )}
                  <Etiqueta>{ORIGEM[n.origem]}</Etiqueta>
                </div>
              </div>
              <div className="mt-2">
                <Progresso meta={n.meta} entregue={n.entregue} />
              </div>
              <p className="mt-1 text-xs text-mudo">
                {ativa
                  ? `Vale ${prazo(n.validade, agora)} (até ${dataHora(n.validade)})`
                  : n.status === "ativa"
                    ? "Prazo encerrado"
                    : `Pedido ${n.status}`}
                {ativa && n.reservado > 0 && ` · ${n.reservado} já reservados`}
              </p>
              {ativa && user && papel && (
                <FormReservar necessidade={n.id} saldo={saldo} />
              )}
              {ativa && !user && (
                <Link href="/login" className={`${botaoCls} mt-3 w-full`}>
                  Entre para reservar
                </Link>
              )}
              {coordena && n.status !== "removida" && (
                <form action={alterarStatusNecessidade} className="mt-3">
                  <input type="hidden" name="id" value={n.id} />
                  <input
                    type="hidden"
                    name="status"
                    value={n.status === "ativa" ? "pausada" : "ativa"}
                  />
                  <button className={`${botaoSecCls} w-full`}>
                    {n.status === "ativa"
                      ? "Já temos o suficiente (pausar)"
                      : "Retomar pedido"}
                  </button>
                </form>
              )}
            </article>
          );
        })}
      </section>

      {coordena && (
        <section className={`${cartaoCls} flex flex-col gap-6 p-5`}>
          <h2 className="text-lg font-bold text-tinta">Coordenação do local</h2>
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-texto">
              Confirmar uma entrega
            </h3>
            <FormConfirmar />
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-texto">
              Abrir um novo pedido
            </h3>
            <FormNecessidade local={local.id} />
          </div>
        </section>
      )}
    </>
  );
}

async function Resolve({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Detalhe id={id} />;
}

export default function LocalPage(props: PageProps<"/locais/[id]">) {
  return (
    <Pagina
      titulo="Local de ajuda"
      voltar={{ href: "/locais", rotulo: "Voltar ao mapa" }}
    >
      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-[22px] bg-white" />
        }
      >
        <Resolve params={props.params} />
      </Suspense>
    </Pagina>
  );
}
