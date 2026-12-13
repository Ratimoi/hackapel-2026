/** Contrato da IA de apoio à Defesa Civil (RF-15). */

/** `ia`: texto gerado pelo modelo. `regras`: texto determinístico (plano B). */
export type OrigemIA = "ia" | "regras";

/** Toda saída de IA vem com uma explicação legível e a origem. */
export type ResultadoIA<T> = { saida: T; explicacao: string; origem: OrigemIA };

export type NecessidadeEntrada = {
  id: string;
  item: string;
  categoria: string;
  meta: number;
  entregue: number;
  status: string;
  validade: string;
};

export type LocalEntrada = {
  id: string;
  nome: string;
  tipo: string;
  endereco: string | null;
  lat: number | null;
  lng: number | null;
  status: string;
  origem: string;
  necessidades: NecessidadeEntrada[];
  /**
   * true quando `endereco`, `lat` e `lng` são só o valor público da DEC-14 (bairro ou rua
   * sem número), por falta do endereço real. Serve para zonas, não para achar duplicados.
   */
  aproximado?: boolean;
};

export type Sinal = {
  tipo: "duplicado" | "fora_do_padrao";
  /** Ids dos locais (duplicado) ou da necessidade (fora do padrão). */
  ids: string[];
  explicacao: string;
};

export type ItemCritico = { item: string; local: string; falta: number };

export type Zona = {
  nome: string;
  centro: { lat: number; lng: number } | null;
  locais: number;
  alojamentos: number;
  pontosColeta: number;
  areasRecuperacao: number;
  pedidosAbertos: number;
  /** Pedidos de medicamento: só para a Defesa Civil, nunca enviados à IA. */
  pedidosMedicamento: number;
  /** Entregue / meta dos pedidos abertos, de 0 a 100. */
  percentualAtendido: number;
  vencendo24h: number;
  criticos: ItemCritico[];
  simulado: boolean;
};

export type Panorama = {
  geradoEm: string;
  zonas: Zona[];
  sinais: Sinal[];
};
