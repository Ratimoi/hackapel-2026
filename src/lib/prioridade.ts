/**
 * Prioridade explicável de uma necessidade. Só explica: a ordem das listas
 * continua vindo do banco (DEC-08) e a decisão é sempre do operador.
 * Os pesos são parâmetros de demonstração, não valores oficiais.
 */
export type PesosPrioridade = {
  /** peso da urgência marcada ou por vencimento (0 ou 1) */
  urgencia: number;
  /** peso do déficit: parte da meta que ainda está em aberto (0 a 1) */
  deficit: number;
  /** peso da proximidade do prazo (0 a 1, cheio com o prazo em até 24 h) */
  prazo: number;
};

export const PESOS_DEMO: PesosPrioridade = {
  urgencia: 0.4,
  deficit: 0.35,
  prazo: 0.25,
};

export type EntradaPrioridade = {
  urgente: boolean;
  meta: number;
  entregue: number;
  reservado: number;
  validadeMs: number | null;
};

export type Nivel = "alta" | "media" | "baixa";

export type Prioridade = {
  nivel: Nivel;
  /** 0 a 1; null quando faltam dados */
  pontos: number | null;
  motivos: string[];
  /** texto único e curto para mostrar na tela */
  justificativa: string;
  /** há dados faltando: não mostrar certeza */
  incompleta: boolean;
};

const HORA = 3_600_000;
const JANELA_PRAZO_H = 72;

export function calcularPrioridade(
  e: EntradaPrioridade,
  agoraMs: number,
  pesos: PesosPrioridade = PESOS_DEMO,
): Prioridade {
  const dadosOk = Number.isFinite(e.meta) && e.meta > 0;
  if (!dadosOk) {
    return {
      nivel: "baixa",
      pontos: null,
      motivos: [],
      justificativa: "Dados insuficientes para estimar a prioridade.",
      incompleta: true,
    };
  }

  const saldo = Math.max(e.meta - e.entregue - e.reservado, 0);
  const deficit = saldo / e.meta;
  const horas = e.validadeMs === null ? null : (e.validadeMs - agoraMs) / HORA;
  const proximidade =
    horas === null
      ? 0
      : horas <= 24
        ? 1
        : Math.max(0, 1 - (horas - 24) / (JANELA_PRAZO_H - 24));

  const soma = pesos.urgencia + pesos.deficit + pesos.prazo;
  const pontos =
    (pesos.urgencia * (e.urgente ? 1 : 0) +
      pesos.deficit * deficit +
      pesos.prazo * proximidade) /
    (soma || 1);

  const motivos: string[] = [];
  if (e.urgente) motivos.push("foi marcada ou vence em até 24 h");
  if (saldo > 0)
    motivos.push(
      `ainda faltam ${saldo} de ${e.meta} (${Math.round(deficit * 100)}%)`,
    );
  else motivos.push("a meta já está coberta por reservas e entregas");
  if (horas !== null && horas > 0 && horas <= JANELA_PRAZO_H)
    motivos.push(`o prazo termina em ${Math.max(1, Math.round(horas))} h`);

  const nivel: Nivel =
    pontos >= 0.6 ? "alta" : pontos >= 0.3 ? "media" : "baixa";
  const rotulo = { alta: "alta", media: "média", baixa: "baixa" }[nivel];
  const incompleta = e.validadeMs === null;
  return {
    nivel,
    pontos,
    motivos,
    justificativa: `Prioridade ${rotulo}: ${motivos.join("; ")}.${
      incompleta ? " Sem prazo informado." : ""
    }`,
    incompleta,
  };
}
