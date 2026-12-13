import Link from "next/link";
import { Suspense } from "react";
import { cancelarInscricao, inscrever } from "./actions";
import { NovaTarefa } from "./nova-tarefa";
import {
  Pagina,
  Pilula,
  Vazio,
  botaoCls,
  botaoSecCls,
  cartaoCls,
} from "@/components/ui";
import { dataHora } from "@/lib/formato";
import { rotuloOrigem } from "@/lib/rotulos";
import { getPerfil } from "@/lib/perfil";
import { createClient } from "@/lib/supabase/server";

async function Conteudo() {
  const { user, papel } = await getPerfil();
  const supabase = await createClient();

  const { data: tarefas } = await supabase
    .from("tarefas")
    .select(
      "id, titulo, vagas, inscritas, inicio, fim, origem, local:locais(nome)",
    )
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
      {tarefas?.map((t) => {
        const minha = minhas.get(t.id);
        const lotada = t.inscritas >= t.vagas;
        return (
          <article
            key={t.id}
            className={`${cartaoCls} flex flex-col gap-3 p-4`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold text-tinta">{t.titulo}</h2>
                <p className="text-sm text-mudo">{t.local?.nome ?? "—"}</p>
              </div>
              {t.origem !== "real" && (
                <Pilula tom="laranja">{rotuloOrigem(t)}</Pilula>
              )}
            </div>
            <p className="text-sm text-texto">
              {dataHora(t.inicio)} até {dataHora(t.fim)}
            </p>
            <p className="text-sm text-texto">
              {t.inscritas} de {t.vagas} vagas preenchidas
              {lotada && !minha ? " · lotada" : ""}
            </p>
            {minha ? (
              <div className="flex flex-col gap-2 rounded-2xl bg-verde-claro p-3 text-verde">
                <p className="text-sm font-medium">
                  Você está inscrito. Mostre este código ao coordenador:
                </p>
                <p className="text-2xl font-bold tracking-widest">
                  {minha.codigo}
                </p>
                <form action={cancelarInscricao}>
                  <input type="hidden" name="inscricao" value={minha.id} />
                  <button
                    className={`${botaoSecCls} min-h-10 px-4 text-[13px]`}
                  >
                    Cancelar inscrição
                  </button>
                </form>
              </div>
            ) : !user ? (
              <Link href="/login" className={botaoCls}>
                Entre para se inscrever
              </Link>
            ) : (
              <form action={inscrever}>
                <input type="hidden" name="tarefa" value={t.id} />
                <button className={botaoCls} disabled={lotada}>
                  {lotada ? "Sem vagas" : "Quero ajudar"}
                </button>
              </form>
            )}
          </article>
        );
      })}
      {locais.length > 0 && <NovaTarefa locais={locais} />}
    </>
  );
}

export default function TarefasPage() {
  return (
    <Pagina
      titulo="Doar tempo"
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
