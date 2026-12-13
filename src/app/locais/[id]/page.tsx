import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { alterarStatusNecessidade } from "../actions";
import { ConfirmarComunidade } from "./confirmar";
import {
  FormConfirmar,
  FormEditarLocal,
  FormEditarNecessidade,
  FormNecessidade,
  FormRemoverFoto,
} from "./painel";
import { Icone, Selo } from "@/components/local-ui";
import { botaoSecCls } from "@/components/ui";
import { inicialMaiuscula, rotuloExpira } from "@/lib/formato";
import { getPerfil } from "@/lib/perfil";
import { rotuloOrigem, TIPO_LOCAL } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

// Fora do componente: a hora atual muda a cada requisição (a página é dinâmica).
const agoraMs = () => Date.now();

async function Detalhe({ id }: { id: string }) {
  const supabase = await createClient();
  const { user, papel } = await getPerfil();

  const { data: local } = await supabase
    .from("locais")
    .select(
      "id, nome, tipo, endereco, lat, lng, foto_path, selo, origem, fonte, verificado_em, autor_nome, status, necessidades(id, item, meta, reservado, entregue, validade, status, origem, urgente, travado_pela_dc)",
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

  // DEC-14: área em recuperação e alojamento chegam com endereço público reduzido.
  // Defesa Civil, coordenador do local e quem criou veem o completo pela RPC
  // (ela recusa os demais; o autor não dá para saber aqui, então tenta logado).
  let completo: { r_endereco: string; r_lat: number; r_lng: number } | null =
    null;
  if (user && local.tipo !== "ponto_coleta") {
    const { data } = await supabase.rpc("local_completo", { p_local: id });
    completo = data?.[0] ?? null;
  }

  // DEC-12: foto de alojamento fica no bucket privado; quem pode ver (Defesa
  // Civil, coordenação, quem enviou) recebe uma URL assinada que vale 10 min.
  // Para os demais a RLS recusa e a página mostra o aviso no lugar da foto.
  let foto: string | null = null;
  if (local.foto_path && local.tipo === "alojamento") {
    if (user) {
      const { data } = await supabase.storage
        .from("fotos-privadas")
        .createSignedUrl(local.foto_path, 600);
      foto = data?.signedUrl ?? null;
    }
  } else if (local.foto_path) {
    foto = supabase.storage.from("locais-fotos").getPublicUrl(local.foto_path)
      .data.publicUrl;
  }
  const fotoPrivada = !foto && !!local.foto_path && local.tipo === "alojamento";
  const agora = agoraMs();
  // Urgentes primeiro (DEC-08), depois o que vence antes.
  const necessidades = [...local.necessidades].sort(
    (a, b) =>
      Number(b.urgente) - Number(a.urgente) ||
      +new Date(a.validade) - +new Date(b.validade),
  );
  const destino =
    completo?.r_lat != null && completo?.r_lng != null
      ? { lat: completo.r_lat, lng: completo.r_lng }
      : local.lat !== null && local.lng !== null
        ? { lat: local.lat, lng: local.lng }
        : null;
  const rota = destino
    ? `https://www.google.com/maps/dir/?api=1&destination=${destino.lat},${destino.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(completo?.r_endereco ?? local.endereco ?? local.nome)}`;
  // Meta atingida sai da lista de pedidos e vira o aviso "já temos o suficiente".
  const atingidas = necessidades.filter((n) => n.entregue >= n.meta);
  const abertas = necessidades.filter((n) => n.entregue < n.meta);

  return (
    <>
      <aside className="vidro flex flex-col gap-3 rounded-[28px] p-3.5 md:w-[400px] md:flex-none">
        <Link
          href="/locais/o-que-falta"
          className="inline-flex items-center gap-1.5 px-1 text-[13px] font-semibold text-azul"
        >
          ‹ Voltar à lista
        </Link>

        {foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={foto}
            alt={`Foto de ${local.nome}`}
            className="h-[190px] w-full rounded-[18px] object-cover"
          />
        ) : (
          <div className="flex h-[190px] items-end rounded-[18px] bg-gradient-to-br from-[#b9c7d6] to-[#8fa3b8] p-3 text-[11px] font-semibold text-white">
            {fotoPrivada
              ? "A foto de alojamento é vista só pela Defesa Civil e pela coordenação"
              : "Sem foto deste local"}
          </div>
        )}

        <div className="flex items-center gap-3">
          <Icone tipo={local.tipo} tamanho="lg" />
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 className="text-[22px] leading-tight font-bold">
              {inicialMaiuscula(local.nome)}
            </h1>
            <span className="flex flex-wrap items-center gap-1.5">
              <Selo selo={local.selo} />
              {local.status !== "ativo" && (
                <span className="rounded-full bg-laranja-claro px-2.5 py-0.5 text-[11px] font-semibold text-laranja-escuro">
                  Local {local.status}
                </span>
              )}
            </span>
          </div>
        </div>

        <ul className="flex flex-col gap-1 px-1 text-[13.5px] text-texto">
          <li>
            {TIPO_LOCAL[local.tipo] ?? local.tipo} ·{" "}
            {local.endereco ?? "Localização no mapa"}
          </li>
          {completo?.r_endereco && (
            <li className="rounded-xl bg-amarelo-claro px-2.5 py-1.5 text-tinta">
              Endereço completo: {completo.r_endereco}
              <span className="block text-xs text-mudo">
                Só a Defesa Civil, quem coordena e quem criou este local veem.
                Não compartilhe.
              </span>
            </li>
          )}
          <li>Informado por {local.autor_nome ?? "—"}</li>
          <li className="text-mudo">{rotuloOrigem(local)}</li>
        </ul>

        <a
          href={rota}
          target="_blank"
          rel="noopener noreferrer"
          className={`${botaoSecCls} w-full`}
        >
          Como chegar
        </a>

        {/* RF-11: só informante e coordenador confirmam; a RPC recusa o autor. */}
        {(papel === "informante" || papel === "coordenador") &&
          local.status === "ativo" && (
            <ConfirmarComunidade local={local.id} selo={local.selo} />
          )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <section className="vidro flex flex-col gap-3 rounded-[28px] p-[22px]">
          <h2 className="text-base font-bold">O que falta</h2>

          {abertas.length === 0 && (
            <p className="text-sm text-mudo">
              Nenhum pedido aberto neste local.
            </p>
          )}

          {abertas.map((n) => {
            const saldo = n.meta - n.reservado - n.entregue;
            const ativa =
              n.status === "ativa" && new Date(n.validade) > new Date(agora);
            const entreguePct = Math.min(100, (n.entregue / n.meta) * 100);
            const reservadoPct = Math.min(100, (n.reservado / n.meta) * 100);
            const expira = rotuloExpira(n.validade, agora);
            return (
              <article
                key={n.id}
                className="flex flex-col gap-2.5 rounded-[22px] bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(30,45,70,.07)]"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex justify-between gap-2 text-[13px] font-semibold">
                      <h3>{inicialMaiuscula(n.item)}</h3>
                      <span>
                        {n.entregue} de {n.meta}
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={n.meta}
                      aria-valuenow={n.entregue}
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
                    </div>
                    <div className="mt-1.5 flex justify-between gap-2 text-[11.5px] text-mudo">
                      <span>
                        {n.reservado} reservados · faltam {Math.max(0, saldo)}
                      </span>
                      <span
                        className={
                          n.urgente ? "font-semibold text-vermelho-escuro" : ""
                        }
                      >
                        {n.urgente
                          ? `Urgente · ${expira.toLowerCase()}`
                          : expira}
                        {n.status !== "ativa" && ` · ${n.status}`}
                      </span>
                    </div>
                  </div>
                </div>

                {ativa && user && papel && saldo > 0 && (
                  <Link
                    href={`/locais/${local.id}/reservar?n=${n.id}`}
                    className="flex min-h-11 items-center justify-center rounded-full bg-azul px-4 text-[13px] font-semibold text-white"
                  >
                    Reservar
                  </Link>
                )}
                {ativa && !user && (
                  <Link
                    href="/login"
                    className="flex min-h-11 items-center justify-center rounded-full bg-azul px-4 text-[13px] font-semibold text-white"
                  >
                    Entre para reservar
                  </Link>
                )}
                {coordena && n.travado_pela_dc && papel !== "defesa_civil" && (
                  <p className="rounded-[14px] bg-amarelo-claro px-3 py-2 text-[12.5px] font-semibold text-amarelo-escuro">
                    Pausado pela Defesa Civil. Só ela pode retomar este pedido.
                  </p>
                )}
                {coordena &&
                  n.status !== "removida" &&
                  (papel === "defesa_civil" || !n.travado_pela_dc) && (
                    <form action={alterarStatusNecessidade}>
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
                {coordena &&
                  n.status !== "removida" &&
                  (papel === "defesa_civil" || !n.travado_pela_dc) && (
                    <FormEditarNecessidade
                      necessidade={{ id: n.id, item: n.item, meta: n.meta }}
                      minimo={n.reservado + n.entregue}
                    />
                  )}
              </article>
            );
          })}

          {atingidas.map((n) => (
            <div
              key={n.id}
              className="flex items-center justify-between gap-3 rounded-[22px] border border-linha px-4 py-2.5"
            >
              <span className="text-xs text-mudo">
                <b className="text-texto">Já temos o suficiente</b> · {n.item} (
                {n.entregue} de {n.meta})
              </span>
              <span className="rounded-full bg-verde-claro px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-verde-escuro">
                Meta atingida
              </span>
            </div>
          ))}
        </section>

        {coordena && (
          <section className="vidro flex flex-col gap-6 rounded-[28px] p-[22px]">
            <h2 className="text-base font-bold">Coordenação do local</h2>
            {papel === "defesa_civil" && (
              <FormEditarLocal
                local={{
                  id: local.id,
                  nome: local.nome,
                  endereco: completo?.r_endereco ?? local.endereco ?? "",
                  selo: local.selo,
                  simulado: local.origem === "simulado",
                }}
              />
            )}
            {papel === "defesa_civil" && local.foto_path && (
              <FormRemoverFoto local={local.id} />
            )}
            <FormConfirmar />
            <FormNecessidade local={local.id} />
          </section>
        )}
      </div>
    </>
  );
}

export default function LocalPage(props: PageProps<"/locais/[id]">) {
  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pb-5 md:flex-row">
      <Suspense
        fallback={
          <div className="h-96 w-full animate-pulse rounded-[28px] bg-white/60" />
        }
      >
        <Resolve params={props.params} />
      </Suspense>
    </main>
  );
}

async function Resolve({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Detalhe id={id} />;
}
