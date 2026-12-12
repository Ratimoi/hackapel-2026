import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  alterarStatusLocal,
  alterarStatusNecessidade,
} from "@/app/locais/actions";
import { Etiqueta, botaoSecCls } from "@/components/ui";
import { getPerfil } from "@/lib/perfil";
import { ORIGEM, SELO, TIPO_LOCAL } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

function Acao({
  action,
  id,
  status,
  children,
}: {
  action: (f: FormData) => Promise<void>;
  id: string;
  status: string;
  children: React.ReactNode;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button className={`${botaoSecCls} px-3 py-1 text-sm`}>{children}</button>
    </form>
  );
}

async function Painel() {
  const { papel } = await getPerfil();
  if (papel !== "defesa_civil") redirect("/");

  const supabase = await createClient();
  const [{ data: locais }, { data: auditoria }] = await Promise.all([
    supabase
      .from("locais")
      .select(
        "id, nome, tipo, status, selo, origem, autor_nome, necessidades(id, item, categoria, meta, entregue, status, origem)",
      )
      .order("criado_em", { ascending: false }),
    supabase
      .from("auditoria")
      .select("id, acao, entidade, em")
      .order("id", { ascending: false })
      .limit(10),
  ]);

  return (
    <>
      <ul className="flex flex-col gap-4">
        {(locais ?? []).map((l) => (
          <li key={l.id} className="rounded border border-zinc-300 p-3">
            <p className="font-medium">{l.nome}</p>
            <p className="text-sm text-zinc-600">
              {TIPO_LOCAL[l.tipo]} · por {l.autor_nome ?? "—"}
            </p>
            <div className="my-1 flex flex-wrap gap-1">
              <Etiqueta>{l.status}</Etiqueta>
              <Etiqueta>{SELO[l.selo]}</Etiqueta>
              <Etiqueta>{ORIGEM[l.origem]}</Etiqueta>
            </div>
            <div className="flex flex-wrap gap-2">
              {l.status === "ativo" ? (
                <Acao action={alterarStatusLocal} id={l.id} status="pausado">
                  Pausar local
                </Acao>
              ) : (
                <Acao action={alterarStatusLocal} id={l.id} status="ativo">
                  Reativar local
                </Acao>
              )}
              {l.status !== "removido" && (
                <Acao action={alterarStatusLocal} id={l.id} status="removido">
                  Remover local
                </Acao>
              )}
            </div>
            <ul className="mt-3 flex flex-col gap-2">
              {l.necessidades.map((n) => (
                <li key={n.id} className="rounded bg-zinc-50 p-2 text-sm">
                  {n.item} — {n.entregue}/{n.meta} · {n.status}
                  {n.categoria === "medicamento" && " · medicamento (privado)"}
                  <div className="mt-1 flex gap-2">
                    <Acao
                      action={alterarStatusNecessidade}
                      id={n.id}
                      status={n.status === "ativa" ? "pausada" : "ativa"}
                    >
                      {n.status === "ativa" ? "Pausar" : "Retomar"}
                    </Acao>
                    {n.status !== "removida" && (
                      <Acao
                        action={alterarStatusNecessidade}
                        id={n.id}
                        status="removida"
                      >
                        Remover
                      </Acao>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <section>
        <h2 className="text-lg font-medium">Últimas ações registradas</h2>
        <ul className="text-sm text-zinc-700">
          {(auditoria ?? []).map((a) => (
            <li key={a.id}>
              {new Date(a.em).toLocaleString("pt-BR")} · {a.acao} ({a.entidade})
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default function DefesaPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-2xl font-semibold">Defesa Civil</h1>
      <Suspense fallback={<p className="text-sm">Carregando…</p>}>
        <Painel />
      </Suspense>
    </main>
  );
}
