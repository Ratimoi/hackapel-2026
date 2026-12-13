import { pareceMedicamento } from "./medicamento";
import type { LocalEntrada, Sinal } from "./tipos";

/** Distância em metros entre dois pontos (haversine). */
export function distanciaMetros(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const r = 6_371_000;
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(h));
}

export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Semelhança entre dois textos, de 0 a 1 (coeficiente de Dice em bigramas). */
export function semelhanca(a: string, b: string): number {
  const x = normalizar(a).replace(/ /g, "");
  const y = normalizar(b).replace(/ /g, "");
  if (x === y) return 1;
  if (x.length < 2 || y.length < 2) return 0;
  const bigramas = (s: string) => {
    const m = new Map<string, number>();
    for (let i = 0; i < s.length - 1; i++) {
      const g = s.slice(i, i + 2);
      m.set(g, (m.get(g) ?? 0) + 1);
    }
    return m;
  };
  const bx = bigramas(x);
  const by = bigramas(y);
  let comum = 0;
  for (const [g, n] of bx) comum += Math.min(n, by.get(g) ?? 0);
  return (2 * comum) / (x.length - 1 + (y.length - 1));
}

const RAIO_DUPLICADO_M = 200;
const NOME_PARECIDO = 0.6;
const NOME_QUASE_IGUAL = 0.85;
const VEZES_A_MEDIANA = 5;
const META_MUITO_ALTA = 1000;

function coordenada(l: LocalEntrada) {
  if (l.aproximado) return null;
  return l.lat !== null && l.lng !== null ? { lat: l.lat, lng: l.lng } : null;
}

function duplicados(locais: LocalEntrada[]): Sinal[] {
  const sinais: Sinal[] = [];
  for (let i = 0; i < locais.length; i++) {
    for (let j = i + 1; j < locais.length; j++) {
      const a = locais[i];
      const b = locais[j];
      const nome = semelhanca(a.nome, b.nome);
      const ca = coordenada(a);
      const cb = coordenada(b);
      const dist = ca && cb ? distanciaMetros(ca, cb) : null;
      const mesmoEndereco =
        !a.aproximado &&
        !b.aproximado &&
        !!a.endereco &&
        !!b.endereco &&
        normalizar(a.endereco) === normalizar(b.endereco);

      let motivo: string | null = null;
      if (dist !== null && dist <= RAIO_DUPLICADO_M && nome >= NOME_PARECIDO) {
        motivo = `nomes parecidos a ${Math.round(dist)} m um do outro`;
      } else if (mesmoEndereco) {
        motivo = "mesmo endereço";
      } else if (dist === null && nome >= NOME_QUASE_IGUAL) {
        motivo = "nomes quase iguais (sem coordenada para comparar)";
      }
      if (motivo) {
        sinais.push({
          tipo: "duplicado",
          ids: [a.id, b.id],
          explicacao: `Possível local duplicado: "${a.nome}" e "${b.nome}", ${motivo}.`,
        });
      }
    }
  }
  return sinais;
}

function mediana(valores: number[]): number {
  const v = [...valores].sort((x, y) => x - y);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}

function foraDoPadrao(locais: LocalEntrada[]): Sinal[] {
  const pedidos = locais.flatMap((l) =>
    l.necessidades
      .filter((n) => n.status === "ativa")
      .map((n) => ({ ...n, local: l.nome, chave: normalizar(n.item) })),
  );
  const sinais: Sinal[] = [];
  for (const p of pedidos) {
    const outros = pedidos
      .filter((o) => o.chave === p.chave && o.id !== p.id)
      .map((o) => o.meta);
    const referencia = outros.length >= 3 ? mediana(outros) : null;
    if (referencia && p.meta > referencia * VEZES_A_MEDIANA) {
      sinais.push({
        tipo: "fora_do_padrao",
        ids: [p.id],
        explicacao: `Pedido fora do padrão em "${p.local}": ${p.meta} de ${p.item}, mais de ${VEZES_A_MEDIANA}x a mediana dos outros pedidos desse item (${referencia}).`,
      });
    } else if (!referencia && p.meta >= META_MUITO_ALTA) {
      sinais.push({
        tipo: "fora_do_padrao",
        ids: [p.id],
        explicacao: `Quantidade muito alta em "${p.local}": ${p.meta} de ${p.item}. Vale conferir com quem pediu.`,
      });
    }
  }
  return sinais;
}

/**
 * Sinais para a Defesa Civil revisar. Só regras, sem IA: o resultado é
 * determinístico e explicável. Nada é removido automaticamente.
 */
export function detectarSinais(locais: LocalEntrada[]): Sinal[] {
  const ativos = locais.filter((l) => l.status !== "removido");
  const semMedicamento = ativos.map((l) => ({
    ...l,
    necessidades: l.necessidades.filter(
      (n) => !pareceMedicamento(n.item, n.categoria),
    ),
  }));
  return [...duplicados(ativos), ...foraDoPadrao(semMedicamento)];
}
