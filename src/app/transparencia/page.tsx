import Link from "next/link";
import { Suspense } from "react";
import { Pagina, Pilula, Progresso, Vazio, cartaoCls } from "@/components/ui";
import { rotuloOrigem, TIPO_LOCAL, tomOrigem } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

function Numero({ valor, rotulo }: { valor: number; rotulo: string }) {
  return (
    <div className={`${cartaoCls} p-4 text-center`}>
      <p className="text-3xl font-bold text-azul">{valor}</p>
      <p className="text-xs font-medium text-mudo">{rotulo}</p>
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
    <>
      <div className="grid grid-cols-3 gap-3">
        <Numero valor={locais.length} rotulo="locais ativos" />
        <Numero valor={soma((l) => l.r_entregue)} rotulo="itens entregues" />
        <Numero valor={soma((l) => l.r_abertas)} rotulo="pedidos abertos" />
      </div>
      {simulado && (
        <p className="rounded-2xl bg-laranja-claro px-4 py-3 text-sm font-medium text-laranja">
          Parte destes números é de demonstração: cada local indica se o dado é
          real, simulado ou pendente de validação.
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {locais.map((l) => (
          <li key={l.r_local} className={`${cartaoCls} p-4`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <Link
                  href={`/locais/${l.r_local}`}
                  className="text-base font-semibold text-tinta hover:underline"
                >
                  {l.r_nome}
                </Link>
                <p className="text-sm text-mudo">{TIPO_LOCAL[l.r_tipo]}</p>
              </div>
              <Pilula tom={tomOrigem({ origem: l.r_origem })}>
                {rotuloOrigem({ origem: l.r_origem })}
              </Pilula>
            </div>
            {l.r_meta > 0 ? (
              <div className="mt-3">
                <Progresso meta={l.r_meta} entregue={l.r_entregue} />
                {l.r_reservado > 0 && (
                  <p className="text-xs text-mudo">
                    {l.r_reservado} reservados a caminho
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-2 text-sm text-mudo">
                Nenhum pedido registrado.
              </p>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function TransparenciaPage() {
  return (
    <Pagina
      titulo="Transparência"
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
  );
}
