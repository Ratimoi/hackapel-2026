import type { NecessidadeResumo } from "./tipos";

/**
 * Necessidades ativas que a IA usa para responder.
 * TODO: ler do Supabase quando a tabela de necessidades existir
 * (só itens ativos e públicos; medicamentos nunca entram aqui).
 */
export async function buscarNecessidadesAtivas(): Promise<NecessidadeResumo[]> {
  return [];
}
