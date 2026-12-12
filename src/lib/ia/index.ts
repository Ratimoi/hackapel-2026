// Só no servidor: lê o banco com a sessão do usuário e chama o Gemini.
import { gerarComGemini } from "@/lib/assistente/gemini";
import { getPerfil } from "@/lib/perfil";
import { createClient } from "@/lib/supabase/server";
import { gerarPanorama } from "./panorama";
import type { LocalEntrada, Panorama, ResultadoIA } from "./tipos";

export type { Panorama, ResultadoIA, Sinal, Zona } from "./tipos";

export class AcessoNegado extends Error {}

/**
 * Panorama das zonas afetadas para o painel da Defesa Civil (RF-15).
 * Números e sinais saem por regras; a IA só escreve o resumo em texto.
 * Lança AcessoNegado se quem chama não for da Defesa Civil.
 */
export async function panoramaDefesaCivil(): Promise<ResultadoIA<Panorama>> {
  const { papel } = await getPerfil();
  if (papel !== "defesa_civil") throw new AcessoNegado("Só a Defesa Civil.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("locais")
    .select(
      "id, nome, tipo, endereco, lat, lng, status, origem, necessidades(id, item, categoria, meta, entregue, status, validade)",
    )
    .neq("status", "removido");
  if (error) throw new Error(`Falha ao ler locais: ${error.message}`);

  const resultado = await gerarPanorama(
    (data ?? []) as LocalEntrada[],
    (instrucao) =>
      gerarComGemini(instrucao, [
        { papel: "usuario", texto: "Escreva o panorama da situação agora." },
      ]),
  );

  // Cada sinal fica gravado para a Defesa Civil (sem repetir). Falha aqui não derruba o panorama.
  if (resultado.saida.sinais.length > 0) {
    await supabase.rpc("registrar_sinais", {
      p_sinais: resultado.saida.sinais.map((s) => ({
        tipo: s.tipo,
        ids: s.ids,
        explicacao: s.explicacao,
        origem: "regras",
      })),
    });
  }
  return resultado;
}
