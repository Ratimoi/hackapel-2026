import { createClient } from "@/lib/supabase/server";
import { InicioMapa, type LocalTela } from "./inicio-mapa";

const DOIS_DIAS = 48 * 60 * 60 * 1000;

// Fora do componente: a hora atual muda a cada requisição (a página é dinâmica).
const agoraMs = () => Date.now();

export async function TelaMapa() {
  const supabase = await createClient();
  // RLS já entrega só o que é público: necessidades ativas, no prazo e não atendidas.
  const { data } = await supabase
    .from("locais")
    .select(
      "id, nome, tipo, endereco, lat, lng, selo, origem, necessidades(id, item, meta, entregue, reservado, validade)",
    )
    .order("criado_em", { ascending: false });

  const agora = agoraMs();
  const locais: LocalTela[] = (data ?? [])
    .filter((l) => l.necessidades.length > 0)
    .map((l) => {
      // Urgência: o que vence antes aparece primeiro; "urgente" = vence em até 48 h.
      const necessidades = [...l.necessidades].sort(
        (a, b) => +new Date(a.validade) - +new Date(b.validade),
      );
      return {
        id: l.id,
        nome: l.nome,
        tipo: l.tipo,
        endereco: l.endereco,
        lat: l.lat,
        lng: l.lng,
        selo: l.selo,
        origem: l.origem,
        urgente: necessidades.some(
          (n) =>
            n.entregue < n.meta && +new Date(n.validade) - agora <= DOIS_DIAS,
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
    });

  return <InicioMapa locais={locais} />;
}
