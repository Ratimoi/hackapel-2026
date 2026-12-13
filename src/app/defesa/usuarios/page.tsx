import { Suspense } from "react";
import { FormDesbloquear, FormPapel, PAPEIS } from "./acoes";
import {
  Pagina,
  Pilula,
  Vazio,
  botaoSecCls,
  cartaoCls,
  inputCls,
} from "@/components/ui";
import { dataHora } from "@/lib/formato";
import { getPerfil } from "@/lib/perfil";
import { createClient } from "@/lib/supabase/server";

async function Lista({ busca }: { busca: string }) {
  const { user, papel } = await getPerfil();
  if (papel !== "defesa_civil")
    return (
      <div className={`${cartaoCls} p-5 text-sm text-texto`}>
        Área só para a Defesa Civil.
      </div>
    );

  const supabase = await createClient();
  let consulta = supabase
    .from("profiles")
    .select("id, nome, papel, bloqueado_de_criar, criado_em")
    .order("criado_em", { ascending: false })
    .limit(100);
  if (busca) consulta = consulta.ilike("nome", `%${busca}%`);
  const { data: pessoas } = await consulta;

  return (
    <>
      <form className="flex gap-2" role="search">
        <input
          name="q"
          type="search"
          defaultValue={busca}
          placeholder="Buscar pelo nome"
          aria-label="Buscar pelo nome"
          maxLength={60}
          className={`${inputCls} min-w-0 flex-1`}
        />
        <button className={botaoSecCls}>Buscar</button>
      </form>

      {!pessoas?.length && (
        <Vazio
          titulo={busca ? "Ninguém com esse nome." : "Nenhuma conta ainda."}
        />
      )}
      <ul className="grid gap-3 md:grid-cols-2">
        {(pessoas ?? []).map((p) => {
          const nome = p.nome ?? "Sem nome";
          const eu = p.id === user?.id;
          return (
            <li key={p.id} className={`${cartaoCls} flex flex-col gap-3 p-4`}>
              <div>
                <p className="font-semibold text-tinta">
                  {nome}
                  {eu && (
                    <span className="ml-1.5 text-sm font-normal text-mudo">
                      (você)
                    </span>
                  )}
                </p>
                <p className="text-xs text-mudo">
                  Conta criada em {dataHora(p.criado_em)}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Pilula tom={p.papel === "defesa_civil" ? "azul" : "cinza"}>
                    {PAPEIS[p.papel as keyof typeof PAPEIS] ?? p.papel}
                  </Pilula>
                  {p.bloqueado_de_criar && (
                    <Pilula tom="vermelho">Bloqueado de criar locais</Pilula>
                  )}
                </div>
              </div>
              {eu ? (
                <p className="text-xs text-mudo">
                  Seu próprio papel não muda por aqui, para a conta não perder o
                  acesso ao painel.
                </p>
              ) : (
                <FormPapel user={p.id} nome={nome} papel={p.papel} />
              )}
              {p.bloqueado_de_criar && (
                <FormDesbloquear user={p.id} nome={nome} />
              )}
            </li>
          );
        })}
      </ul>
      {(pessoas?.length ?? 0) === 100 && (
        <p className="text-sm text-mudo">
          Mostrando as 100 contas mais recentes. Use a busca para achar outras.
        </p>
      )}
    </>
  );
}

async function Resolve({ searchParams }: PageProps<"/defesa/usuarios">) {
  const { q } = await searchParams;
  return (
    <Lista
      busca={
        typeof q === "string"
          ? q
              .replace(/[%_\\]/g, "")
              .trim()
              .slice(0, 60)
          : ""
      }
    />
  );
}

export default function UsuariosPage(props: PageProps<"/defesa/usuarios">) {
  return (
    <Pagina
      titulo="Usuários e papéis"
      subtitulo="Promova informantes verificados a coordenador, defina quem é Defesa Civil e libere quem foi bloqueado. Tudo fica registrado."
      voltar={{ href: "/defesa", rotulo: "Defesa Civil" }}
      largura="max-w-4xl"
    >
      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-[22px] bg-white" />
        }
      >
        <Resolve {...props} />
      </Suspense>
    </Pagina>
  );
}
