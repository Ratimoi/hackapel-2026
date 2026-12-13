import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { BotaoCancelarInscricao, BotaoInscrever } from "./botoes";
import { NovaTarefa } from "./nova-tarefa";
import { Pagina, Pilula, Vazio, botaoCls } from "@/components/ui";
import { inicialMaiuscula, dataHora } from "@/lib/formato";
import { rotuloOrigem } from "@/lib/rotulos";
import { getPerfil } from "@/lib/perfil";
import { createClient } from "@/lib/supabase/server";

async function Conteudo() {
  const { user, papel } = await getPerfil();
  const supabase = await createClient();
  await connection();

  // A RLS deixa a Defesa Civil e quem coordena verem também tarefas encerradas,
  // canceladas ou de local pausado; nelas a inscrição é recusada. Aqui só entram
  // as que ainda aceitam inscrição, as mesmas que o público vê.
  const { data: tarefas } = await supabase
    .from("tarefas")
    .select(
      "id, titulo, vagas, inscritas, inicio, fim, origem, local:locais!inner(nome)",
    )
    .eq("status", "ativa")
    .gt("fim", new Date().toISOString())
    .eq("locais.status", "ativo")
    .order("inicio", { ascending: true });

  const minhas = new Map<string, { id: string; codigo: string }>();
  let locais: { id: string; nome: string }[] = [];
  if (user) {
    const { data } = await supabase
      .from("inscricoes_tarefa")
      .select("id, tarefa_id, codigo")
      .eq("user_id", user.id)
      .neq("status", "cancelada");
    for (const i of data ?? [])
      minhas.set(i.tarefa_id, { id: i.id, codigo: i.codigo });

    const { count } = await supabase
      .from("coordenadores_local")
      .select("local_id", { count: "exact", head: true })
      .eq("user_id", user.id);
    if (papel === "defesa_civil" || count) {
      const { data: l } = await supabase
        .from("locais")
        .select("id, nome")
        .eq("status", "ativo")
        .order("nome");
      locais = l ?? [];
    }
  }

  return (
    <>
      {!tarefas?.length && (
        <Vazio titulo="Nenhuma tarefa aberta agora.">
          Quando um local precisar de voluntários, a tarefa aparece aqui.
        </Vazio>
      )}
      <div className="grid gap-4 empty:hidden sm:grid-cols-2 lg:grid-cols-3">
        {tarefas?.map((t) => {
          const minha = minhas.get(t.id);
          const livres = Math.max(0, t.vagas - t.inscritas);
          return (
            <article
              key={t.id}
              className="flex min-w-0 flex-col rounded-[22px] border border-linha bg-white shadow-[0_2px_10px_rgba(30,45,70,.07)] focus-within:shadow-lg hover:shadow-lg motion-safe:transition-[translate,box-shadow] motion-safe:duration-200 motion-safe:ease-out motion-safe:focus-within:-translate-y-1 motion-safe:hover:-translate-y-1"
            >
              <div className="flex-1 space-y-4 p-5 sm:p-6">
                <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h2 className="min-w-0 text-xl leading-tight font-bold tracking-tight wrap-anywhere text-tinta">
                    {inicialMaiuscula(t.titulo)}
                  </h2>
                  {t.origem !== "real" && <Pilula>{rotuloOrigem(t)}</Pilula>}
                </header>
                <dl className="grid gap-3 text-sm">
                  <div>
                    <dt className="text-xs font-medium text-mudo">Local</dt>
                    <dd className="mt-0.5 font-medium wrap-anywhere text-tinta">
                      {inicialMaiuscula(t.local?.nome ?? "Local não informado")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-mudo">Horário</dt>
                    <dd className="mt-0.5 text-texto">
                      <time dateTime={t.inicio}>{dataHora(t.inicio)}</time> até{" "}
                      <time dateTime={t.fim}>{dataHora(t.fim)}</time>
                    </dd>
                  </div>
                </dl>
              </div>
              <footer className="flex flex-wrap items-center justify-between gap-3 rounded-b-[22px] border-t border-linha bg-papel px-5 py-4 sm:px-6">
                <div>
                  <p
                    className={`font-bold ${livres ? "text-azul-escuro" : "text-texto"}`}
                  >
                    {livres === 0
                      ? "Sem vagas"
                      : livres === 1
                        ? "1 vaga livre"
                        : `${livres} vagas livres`}
                  </p>
                  <p className="text-xs text-mudo">
                    {t.inscritas} de {t.vagas} preenchidas
                  </p>
                </div>
                {minha ? (
                  <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl bg-verde-claro p-3.5">
                    <div>
                      <p className="text-sm font-semibold text-tinta">
                        Inscrição confirmada
                      </p>
                      <p className="text-xs text-texto">
                        Apresente o código na chegada
                      </p>
                      <p className="mt-1 font-mono text-2xl font-bold tracking-widest text-tinta">
                        {minha.codigo}
                      </p>
                    </div>
                    <BotaoCancelarInscricao inscricao={minha.id} />
                  </div>
                ) : (
                  livres > 0 &&
                  (user ? (
                    <BotaoInscrever tarefa={t.id} />
                  ) : (
                    <Link href="/login" className={botaoCls}>
                      Entre para se inscrever
                    </Link>
                  ))
                )}
              </footer>
            </article>
          );
        })}
      </div>
      {locais.length > 0 && (
        <div className="w-full max-w-xl">
          <NovaTarefa locais={locais} />
        </div>
      )}
    </>
  );
}

export default function TarefasPage() {
  return (
    <Pagina
      titulo="Doar tempo"
      largura="max-w-7xl"
      subtitulo="Vagas de voluntariado nos locais de ajuda. Inscreva-se e apresente o código na chegada."
    >
      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-[22px] bg-white" />
        }
      >
        <Conteudo />
      </Suspense>
    </Pagina>
  );
}
