// Só no servidor: lê o banco com a sessão do usuário e chama o Gemini.
import { gerarComGemini } from "@/lib/assistente/gemini";
import { getPerfil } from "@/lib/perfil";
import { createClient } from "@/lib/supabase/server";
import { comEnderecoReal, type EnderecoReal } from "./endereco-real";
import { gerarPanorama } from "./panorama";
import type { LocalEntrada, Panorama, ResultadoIA } from "./tipos";

export type { Panorama, ResultadoIA, Sinal, Zona } from "./tipos";
export { resumoCurto, textoPorRegras } from "./panorama";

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

  // DEC-14: endereço e coordenada reais de alojamentos e áreas, só para as regras.
  const locais = (data ?? []) as LocalEntrada[];
  const reais = new Map<string, EnderecoReal | null>(
    await Promise.all(
      locais
        .filter((l) => l.tipo !== "ponto_coleta")
        .map(async (l) => {
          const { data: linhas } = await supabase.rpc("local_completo", {
            p_local: l.id,
          });
          return [l.id, linhas?.[0] ?? null] as const;
        }),
    ),
  );

  const resultado = await gerarPanorama(
    comEnderecoReal(locais, reais),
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
