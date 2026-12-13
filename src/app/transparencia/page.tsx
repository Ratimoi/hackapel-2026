import { inicialMaiuscula } from "@/lib/formato";
import Link from "next/link";
import { Suspense } from "react";
import { Pagina, Pilula, Progresso, Vazio, cartaoCls } from "@/components/ui";
import { rotuloOrigem, TIPO_LOCAL, tomOrigem } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

const icones = {
  local:
    "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  entrega: "m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5",
  pedido:
    "M9 4H6a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-3M9 3h6v4H9zM9 12h6m-6 4h4",
};

function Numero({
  valor,
  rotulo,
  icone,
}: {
  valor: number;
  rotulo: string;
  icone: keyof typeof icones;
}) {
  return (
    <div
      className={`${cartaoCls} flex min-h-24 min-w-0 flex-col justify-center px-2 py-4 text-center sm:min-h-28 sm:p-5`}
    >
      <div className="flex items-center justify-center gap-1.5 sm:gap-2">
        <svg
          aria-hidden="true"
          className="size-6 shrink-0 text-mudo sm:size-8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={icones[icone]} />
        </svg>
        <p className="min-w-0 text-2xl leading-none font-bold wrap-anywhere text-azul tabular-nums sm:text-3xl">
          {valor}
        </p>
      </div>
      <p className="mt-2 text-xs leading-tight font-medium text-mudo sm:text-sm">
        {rotulo}
      </p>
    </div>
  );
}

async function Painel() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("painel_publico");
  const locais = data ?? [];
  if (!locais.length)
    return <Vazio titulo="Ainda não há locais ativos para mostrar." />;

  const soma = (f: (l: (typeof locais)[number]) => number) =>
    locais.reduce((t, l) => t + f(l), 0);
  const simulado = locais.some((l) => l.r_origem !== "real");

  return (
    <div className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-4 md:grid-cols-[11rem_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-6">
      <aside
        aria-label="Totais"
        className="grid grid-cols-3 content-start gap-2 sm:gap-3 md:grid-cols-1"
      >
        <Numero icone="local" valor={locais.length} rotulo="Locais ativos" />
        <Numero
          icone="entrega"
          valor={soma((l) => l.r_entregue)}
          rotulo="Itens entregues"
        />
        <Numero
          icone="pedido"
          valor={soma((l) => l.r_abertas)}
          rotulo="Pedidos abertos"
        />
      </aside>
      <section
        aria-label="Locais de ajuda"
        tabIndex={0}
        className="grid min-h-0 min-w-0 content-start gap-4 overflow-y-auto overscroll-contain p-1"
      >
        {simulado && (
          <p className="rounded-2xl bg-laranja-claro px-4 py-3 text-sm font-medium text-laranja">
            Parte destes números é de demonstração: cada local indica se o dado
            é real, simulado ou pendente de validação.
          </p>
        )}
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {locais.map((l) => (
            <li
              key={l.r_local}
              className={`${cartaoCls} flex min-w-0 flex-col gap-4 p-4 sm:p-5`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-[1_1_10rem] wrap-anywhere">
                  <Link
                    href={`/locais/${l.r_local}`}
                    className="text-base font-semibold text-tinta hover:underline"
                  >
                    {inicialMaiuscula(l.r_nome)}
                  </Link>
                  <p className="text-sm text-mudo">{TIPO_LOCAL[l.r_tipo]}</p>
                </div>
                <Pilula tom={tomOrigem({ origem: l.r_origem })}>
                  {rotuloOrigem({ origem: l.r_origem })}
                </Pilula>
              </div>
              {l.r_meta > 0 ? (
                <div className="mt-auto">
                  <Progresso meta={l.r_meta} entregue={l.r_entregue} />
                  {l.r_reservado > 0 && (
                    <p className="text-xs text-mudo">
                      {l.r_reservado} reservados a caminho
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-auto text-sm text-mudo">
                  Nenhum pedido registrado.
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function TransparenciaPage() {
  return (
    <div className="flex h-[calc(100dvh-var(--nav-h))] flex-col overflow-clip">
      <Pagina
        titulo="Transparência"
        largura="max-w-7xl min-h-0 pb-4!"
        subtitulo="O que foi pedido e entregue em cada local. Sem nomes nem dados pessoais."
      >
        <Suspense
          fallback={
            <div className="h-48 animate-pulse rounded-[22px] bg-white" />
          }
        >
          <Painel />
        </Suspense>
      </Pagina>
    </div>
  );
}
