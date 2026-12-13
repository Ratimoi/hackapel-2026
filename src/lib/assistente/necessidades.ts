import { createClient } from "@/lib/supabase/server";
import { pareceMedicamento } from "@/lib/ia/medicamento";
import type { NecessidadeResumo } from "./tipos";

type Linha = {
  item: string;
  categoria?: string | null;
  meta: number;
  entregue: number;
  origem: string;
  local: { nome: string; endereco: string | null; tipo: string } | null;
};

/** Converte linhas do banco no resumo enviado à IA; ignora o que já foi atendido. */
export function resumir(linhas: Linha[]): NecessidadeResumo[] {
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
        bairro:
          l.local!.tipo === "ponto_coleta"
            ? (l.local!.endereco ?? undefined)
            : undefined,
        simulado: l.origem === "simulado",
      }))
  );
}

/**
 * Necessidades ativas que a IA usa para responder.
 *
 * Usa o cliente com a sessão do visitante (nunca a service_role), então a RLS já
 * esconde o que não é público. O filtro de medicamento é explícito de propósito:
 * se quem pergunta for da Defesa Civil, a RLS devolveria medicamentos, e eles
 * jamais podem ir para um serviço externo de IA (RF-08).
 */
export async function buscarNecessidadesAtivas(): Promise<NecessidadeResumo[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("necessidades")
    .select(
      "item, categoria, meta, entregue, origem, local:locais!inner(nome, endereco, tipo)",
    )
    .neq("categoria", "medicamento")
    .eq("status", "ativa")
    .gt("validade", new Date().toISOString())
    .eq("locais.status", "ativo")
    .order("validade", { ascending: true })
    .limit(20);
  if (error) throw new Error(`Falha ao ler necessidades: ${error.message}`);
  return resumir(data ?? []);
}
