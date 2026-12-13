import { type Coordenada } from "@/lib/ordenar";
import { createClient } from "@/lib/supabase/server";
import { ListaFalta, type PedidoTela } from "./lista-falta";
import { horaMinuto, rotuloExpira } from "@/lib/formato";
import { calcularPrioridade } from "@/lib/prioridade";

// Fora do componente: a hora atual muda a cada requisição (a página é dinâmica).
const agoraMs = () => Date.now();

export async function TelaFalta({
  origem = null,
}: {
  origem?: Coordenada | null;
}) {
  const supabase = await createClient();
  // RF-03: ordem do banco (urgentes, depois mais perto, depois vencimento).
  // RF-08: a função e a RLS já deixam medicamento de fora.
  const [{ data: ativas }, { data: locais }] = await Promise.all([
    supabase.rpc("necessidades_ativas", {
      p_lat: origem?.lat,
      p_lng: origem?.lng,
    }),
    supabase.from("locais").select("id, nome, tipo, selo"),
  ]);

  const porId = new Map((locais ?? []).map((l) => [l.id, l]));
  const agora = agoraMs();

  const pedidos: PedidoTela[] = (ativas ?? []).flatMap((a) => {
    const local = porId.get(a.local_id);
    if (!local) return [];
    const prio = calcularPrioridade(
      {
        urgente: a.urgente,
        meta: a.meta_total,
        entregue: a.qtd_entregue,
        reservado: a.qtd_reservada,
        validadeMs: a.validade_em ? +new Date(a.validade_em) : null,
      },
      agora,
    );
    return [
      {
        id: a.necessidade_id,
        item: a.item_nome,
        meta: a.meta_total,
        entregue: a.qtd_entregue,
        reservado: a.qtd_reservada,
        saldo: a.saldo,
        urgente: a.urgente,
        expira: rotuloExpira(a.validade_em, agora),
        motivo: prio.justificativa,
        nivel: prio.incompleta ? null : prio.nivel,
        distanciaKm: a.distancia_km,
        localId: local.id,
        localNome: local.nome,
        localTipo: local.tipo,
        selo: local.selo,
      },
    ];
  });

  const temSimulado = (ativas ?? []).some((a) => a.origem === "simulado");

  return (
    <>
      {temSimulado && (
        <p
          role="note"
          className="mx-5 mb-3 rounded-[14px] bg-amarelo-claro px-4 py-2.5 text-[13px] font-semibold text-amarelo-escuro"
        >
          Ambiente de demonstração · dados fictícios. Nada aqui é uma
          necessidade real.
        </p>
      )}
      <ListaFalta
        pedidos={pedidos}
        porPerto={origem !== null}
        atualizadoEm={horaMinuto(agora)}
      />
    </>
  );
}
