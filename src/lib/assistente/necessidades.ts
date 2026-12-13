import { createClient } from "@/lib/supabase/server";
import { pareceMedicamento } from "@/lib/ia/medicamento";
import type { NecessidadeResumo } from "./tipos";

type Linha = {
  item: string;
  categoria?: string | null;
  meta: number;
  entregue: number;
  origem: string;
  urgente?: boolean | null;
  validade?: string | null;
  local: { nome: string; tipo?: string | null; endereco: string | null } | null;
};

/** Converte linhas do banco no resumo enviado à IA; ignora o que já foi atendido. */
export function resumir(
  linhas: Linha[],
  agora: number = Date.now(),
): NecessidadeResumo[] {
  return (
    linhas
      .filter((l) => l.local && l.meta - l.entregue > 0)
      // Segunda barreira do RF-08, além do filtro na consulta.
      .filter((l) => !pareceMedicamento(l.item, l.categoria))
      .map((l) => ({
        item: l.item,
        falta: l.meta - l.entregue,
        unidade: "unidades",
        local: l.local!.nome,
        tipo: l.local!.tipo ?? undefined,
        // DEC-14: só ponto de coleta tem endereço público. Endereço de área em
        // recuperação ou de alojamento é de quem foi afetado e nunca vai à IA.
        endereco:
          l.local!.tipo === "ponto_coleta"
            ? (l.local!.endereco ?? undefined)
            : undefined,
        simulado: l.origem === "simulado",
        urgente: l.urgente ?? false,
        venceEmHoras: l.validade
          ? Math.max(
              0,
              Math.floor((Date.parse(l.validade) - agora) / 3_600_000),
            )
          : undefined,
        entregue: l.entregue,
        meta: l.meta,
      }))
  );
}

/**
 * Tempo máximo da consulta: com o banco fora, a resposta vem do FAQ dentro dos
 * 10 s do RF-17 em vez de esperar o Supabase desistir.
 */
const TEMPO_MAXIMO_MS = 3_000;

/**
 * Necessidades ativas que a IA usa para responder.
 *
 * Usa o cliente com a sessão do visitante (nunca a service_role), então a RLS já
 * esconde o que não é público. O filtro de medicamento é explícito de propósito:
 * se quem pergunta for da Defesa Civil, a RLS devolveria medicamentos, e eles
 * jamais podem ir para um serviço externo de IA (RF-08).
 */
export async function buscarNecessidadesAtivas(
  limite = 20,
): Promise<NecessidadeResumo[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("necessidades")
    .select(
      "item, categoria, meta, entregue, origem, urgente, validade, local:locais!inner(nome, tipo, endereco)",
    )
    .neq("categoria", "medicamento")
    .eq("status", "ativa")
    .gt("validade", new Date().toISOString())
    .eq("locais.status", "ativo")
    .order("urgente", { ascending: false })
    .order("validade", { ascending: true })
    .limit(limite)
    .abortSignal(AbortSignal.timeout(TEMPO_MAXIMO_MS));
  if (error) throw new Error(`Falha ao ler necessidades: ${error.message}`);
  return resumir(data ?? []);
}
