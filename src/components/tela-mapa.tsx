import { ordemDosLocais, type Coordenada } from "@/lib/ordenar";
import { createClient } from "@/lib/supabase/server";
import { InicioMapa, type LocalTela } from "./inicio-mapa";

export async function TelaMapa({
  origem = null,
}: {
  origem?: Coordenada | null;
}) {
  const supabase = await createClient();
  // RLS já entrega só o que é público: necessidades ativas, no prazo e não atendidas.
  // RF-03: a ordem vem do banco (necessidades_ativas): urgentes, depois mais perto, depois vencimento.
  const [{ data }, { data: ativas }] = await Promise.all([
    supabase
      .from("locais")
      .select(
        "id, nome, tipo, endereco, foto_path, lat, lng, selo, origem, fonte, verificado_em, necessidades(id, item, meta, entregue, reservado, validade)",
      )
      .order("criado_em", { ascending: false }),
    supabase.rpc("necessidades_ativas", {
      p_lat: origem?.lat,
      p_lng: origem?.lng,
    }),
  ]);

  const ordem = ordemDosLocais(ativas ?? []);
  const fim = ordem.size;
  // DEC-08: urgente é o que o banco calcula (marcação manual ou prazo curto),
  // não só a coluna da marcação manual.
  const urgentes = new Set(
    (ativas ?? []).filter((n) => n.urgente).map((n) => n.necessidade_id),
  );

  const locais: LocalTela[] = (data ?? [])
    .filter((l) => l.necessidades.length > 0)
    .map((l) => {
      const necessidades = [...l.necessidades].sort(
        (a, b) => +new Date(a.validade) - +new Date(b.validade),
      );
      return {
        id: l.id,
        nome: l.nome,
        tipo: l.tipo,
        endereco: l.endereco,
        fotoUrl:
          l.tipo !== "alojamento" && l.foto_path
            ? supabase.storage.from("locais-fotos").getPublicUrl(l.foto_path)
                .data.publicUrl
            : null,
        lat: l.lat,
        lng: l.lng,
        selo: l.selo,
        origem: l.origem,
        fonte: l.fonte,
        verificado_em: l.verificado_em,
        distanciaKm: ordem.get(l.id)?.distanciaKm ?? null,
        urgente: necessidades.some(
          (n) => urgentes.has(n.id) && n.entregue < n.meta,
        ),
        necessidades: necessidades.map(
          ({ id, item, meta, entregue, reservado }) => ({
            id,
            item,
            meta,
            entregue,
            reservado,
          }),
        ),
      };
    })
    .sort(
      (a, b) =>
        (ordem.get(a.id)?.posicao ?? fim) - (ordem.get(b.id)?.posicao ?? fim),
    );

  return <InicioMapa locais={locais} porPerto={origem !== null} />;
}
