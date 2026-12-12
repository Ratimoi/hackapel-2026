import Link from "next/link";
import { Suspense } from "react";
import { MapaLocais } from "@/components/mapa-lazy";
import { Etiqueta, Progresso } from "@/components/ui";
import { ORIGEM, SELO, TIPO_LOCAL } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

async function Lista() {
  const supabase = await createClient();
  // RLS já entrega só o que é público: necessidades ativas, no prazo e não atendidas.
  const { data: locais } = await supabase
    .from("locais")
    .select(
      "id, nome, tipo, endereco, lat, lng, selo, origem, necessidades(id, item, meta, entregue, validade)",
    )
    .order("criado_em", { ascending: false });

  const comNecessidade = (locais ?? []).filter(
    (l) => l.necessidades.length > 0,
  );

  if (comNecessidade.length === 0)
    return (
      <p className="rounded border border-zinc-300 p-4 text-sm">
        Nenhum pedido de ajuda aberto no momento.
      </p>
    );

  const pontos = comNecessidade
    .filter((l) => l.lat !== null && l.lng !== null)
    .map((l) => ({
      id: l.id,
      nome: l.nome,
      tipo: l.tipo,
      lat: l.lat as number,
      lng: l.lng as number,
      faltam: l.necessidades.filter((n) => n.entregue < n.meta).length,
    }));
  const semCoordenada = comNecessidade.length - pontos.length;

  return (
    <>
      <MapaLocais pontos={pontos} />
      {semCoordenada > 0 && (
        <p className="text-xs text-zinc-600">
          {semCoordenada}{" "}
          {semCoordenada === 1 ? "local aparece" : "locais aparecem"} só na
          lista, por falta de coordenadas.
        </p>
      )}
      <ul className="flex flex-col gap-4">
        {comNecessidade.map((l) => {
          // Urgência: o que vence antes aparece primeiro.
          const itens = [...l.necessidades].sort(
            (a, b) => +new Date(a.validade) - +new Date(b.validade),
          );
          return (
            <li key={l.id} className="rounded border border-zinc-300 p-4">
              <Link
                href={`/locais/${l.id}`}
                className="text-lg font-medium underline"
              >
                {l.nome}
              </Link>
              <p className="text-sm text-zinc-600">
                {TIPO_LOCAL[l.tipo]} · {l.endereco ?? "Localização no mapa"}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                <Etiqueta>{SELO[l.selo]}</Etiqueta>
                <Etiqueta>{ORIGEM[l.origem]}</Etiqueta>
              </div>
              <ul className="mt-3 flex flex-col gap-3">
                {itens.map((n) => (
                  <li key={n.id}>
                    <p className="text-sm font-medium">{n.item}</p>
                    <Progresso meta={n.meta} entregue={n.entregue} />
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function LocaisPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-2xl font-semibold">Onde ajudar</h1>
      <Suspense fallback={<p className="text-sm">Carregando…</p>}>
        <Lista />
      </Suspense>
    </main>
  );
}
