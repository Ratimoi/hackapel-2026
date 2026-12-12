import { pareceMedicamento } from "./medicamento";
import { detectarSinais, distanciaMetros } from "./sinais";
import type {
  ItemCritico,
  LocalEntrada,
  OrigemIA,
  Panorama,
  ResultadoIA,
  Zona,
} from "./tipos";

/** Locais a até esta distância de outro local da zona entram na mesma zona. */
const RAIO_ZONA_M = 1500;
const DIA_MS = 24 * 60 * 60 * 1000;

function coordenada(l: LocalEntrada) {
  return l.lat !== null && l.lng !== null ? { lat: l.lat, lng: l.lng } : null;
}

/** Agrupa locais próximos (encadeamento simples). Sem coordenada: zona própria. */
export function agruparZonas(locais: LocalEntrada[]): LocalEntrada[][] {
  const comCoord = locais.filter(coordenada);
  const semCoord = locais.filter((l) => !coordenada(l));
  const grupos: LocalEntrada[][] = [];
  const visitado = new Set<string>();

  for (const inicio of comCoord) {
    if (visitado.has(inicio.id)) continue;
    const grupo: LocalEntrada[] = [];
    const fila = [inicio];
    visitado.add(inicio.id);
    while (fila.length) {
      const atual = fila.shift()!;
      grupo.push(atual);
      for (const outro of comCoord) {
        if (
          !visitado.has(outro.id) &&
          distanciaMetros(coordenada(atual)!, coordenada(outro)!) <= RAIO_ZONA_M
        ) {
          visitado.add(outro.id);
          fila.push(outro);
        }
      }
    }
    grupos.push(grupo);
  }
  if (semCoord.length) grupos.push(semCoord);
  return grupos;
}

function resumirZona(
  grupo: LocalEntrada[],
  agora: number,
  semCoordenada: boolean,
): Zona {
  const abertos = grupo.flatMap((l) =>
    l.necessidades
      .filter(
        (n) =>
          n.status === "ativa" &&
          new Date(n.validade).getTime() > agora &&
          n.meta - n.entregue > 0,
      )
      .map((n) => ({ ...n, local: l.nome })),
  );
  const gerais = abertos.filter((n) => !pareceMedicamento(n.item, n.categoria));
  const meta = gerais.reduce((s, n) => s + n.meta, 0);
  const entregue = gerais.reduce((s, n) => s + n.entregue, 0);
  const criticos: ItemCritico[] = gerais
    .map((n) => ({ item: n.item, local: n.local, falta: n.meta - n.entregue }))
    .sort((a, b) => b.falta - a.falta)
    .slice(0, 3);

  const faltaPorLocal = new Map<string, number>();
  for (const n of gerais) {
    faltaPorLocal.set(
      n.local,
      (faltaPorLocal.get(n.local) ?? 0) + n.meta - n.entregue,
    );
  }
  const referencia =
    [...faltaPorLocal.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ??
    grupo[0].nome;

  const coords = grupo.map(coordenada).filter((c) => c !== null);
  const centro = coords.length
    ? {
        lat: coords.reduce((s, c) => s + c.lat, 0) / coords.length,
        lng: coords.reduce((s, c) => s + c.lng, 0) / coords.length,
      }
    : null;

  return {
    nome: semCoordenada ? "Locais sem coordenada" : `Região de ${referencia}`,
    centro,
    locais: grupo.length,
    alojamentos: grupo.filter((l) => l.tipo === "alojamento").length,
    pontosColeta: grupo.filter((l) => l.tipo === "ponto_coleta").length,
    areasRecuperacao: grupo.filter((l) => l.tipo === "area_recuperacao").length,
    pedidosAbertos: gerais.length,
    pedidosMedicamento: abertos.length - gerais.length,
    percentualAtendido: meta ? Math.round((entregue / meta) * 100) : 100,
    vencendo24h: gerais.filter(
      (n) => new Date(n.validade).getTime() - agora <= DIA_MS,
    ).length,
    criticos,
    simulado: grupo.every((l) => l.origem === "simulado"),
  };
}

/** Números do panorama, só por regras. As zonas mais críticas vêm primeiro. */
export function montarPanorama(
  locais: LocalEntrada[],
  agora = Date.now(),
): Panorama {
  const ativos = locais.filter((l) => l.status !== "removido");
  const zonas = agruparZonas(ativos)
    .map((g) => resumirZona(g, agora, !coordenada(g[0])))
    .sort(
      (a, b) =>
        a.percentualAtendido - b.percentualAtendido ||
        b.pedidosAbertos - a.pedidosAbertos,
    );
  return {
    geradoEm: new Date(agora).toISOString(),
    zonas,
    sinais: detectarSinais(ativos),
  };
}

function descreverZona(z: Zona): string {
  const tipos = [
    z.alojamentos && `${z.alojamentos} alojamento(s)`,
    z.pontosColeta && `${z.pontosColeta} ponto(s) de coleta`,
    z.areasRecuperacao && `${z.areasRecuperacao} área(s) em recuperação`,
  ]
    .filter(Boolean)
    .join(", ");
  const criticos = z.criticos.length
    ? ` Mais urgente: ${z.criticos.map((c) => `${c.item} (faltam ${c.falta}, ${c.local})`).join("; ")}.`
    : "";
  const vencendo = z.vencendo24h
    ? ` ${z.vencendo24h} pedido(s) vencem em até 24 h.`
    : "";
  return `${z.nome}${z.simulado ? " [simulado]" : ""}: ${z.locais} local(is) (${tipos || "sem tipo"}), ${z.pedidosAbertos} pedido(s) aberto(s), ${z.percentualAtendido}% atendido.${criticos}${vencendo}`;
}

/** Texto do panorama sem IA (plano B). Inclui medicamentos: é só para a Defesa Civil. */
export function textoPorRegras(p: Panorama): string {
  if (!p.zonas.length) return "Nenhum local ativo no momento.";
  const linhas = p.zonas.map((z) => {
    const med = z.pedidosMedicamento
      ? ` ${z.pedidosMedicamento} pedido(s) de medicamento aguardam a Defesa Civil.`
      : "";
    return descreverZona(z) + med;
  });
  if (p.sinais.length) {
    linhas.push(`${p.sinais.length} sinal(is) para revisar.`);
  }
  return linhas.join("\n");
}

/** Instrução enviada ao modelo. Não leva medicamentos nem dados pessoais. */
export function montarInstrucaoPanorama(p: Panorama): string {
  const zonas = p.zonas.map(descreverZona).join("\n");
  const sinais = p.sinais.map((s) => `- ${s.explicacao}`).join("\n");
  return `Você apoia a Defesa Civil de Pelotas (RS) na resposta a um evento climático.
Escreva um panorama geral da situação das zonas afetadas, em português do Brasil, em no máximo 6 frases curtas.

Dados (calculados pelo sistema; use só estes números):
${zonas || "Nenhum local ativo."}

Sinais para revisar:
${sinais || "Nenhum."}

Como escrever:
- Comece pela zona mais crítica e diga por quê, citando os números.
- Aponte o que parece mais urgente e os sinais que merecem conferência.
- Não invente números, locais, itens ou causas. Se algo for simulado, diga que é simulado.
- Não dê ordens nem emita alertas oficiais: é um apoio à decisão, quem decide é a Defesa Civil.
- Não mencione medicamentos.`;
}

export type GerarTexto = (instrucao: string) => Promise<string>;

/** Panorama com texto da IA; se a IA falhar, texto por regras. Nunca lança. */
export async function gerarPanorama(
  locais: LocalEntrada[],
  gerar: GerarTexto,
  agora = Date.now(),
): Promise<ResultadoIA<Panorama>> {
  const panorama = montarPanorama(locais, agora);
  let explicacao = textoPorRegras(panorama);
  let origem: OrigemIA = "regras";

  if (panorama.zonas.length) {
    try {
      explicacao = await gerar(montarInstrucaoPanorama(panorama));
      origem = "ia";
    } catch (erro) {
      console.warn("[ia] panorama por regras:", (erro as Error).message);
    }
  }
  return { saida: panorama, explicacao, origem };
}
