import { dia, hora } from "@/lib/formato";

export const TIPO_LOCAL: Record<string, string> = {
  ponto_coleta: "Ponto de coleta",
  area_recuperacao: "Área em recuperação",
  alojamento: "Alojamento",
};

export const SELO: Record<string, string> = {
  informado: "Informado",
  comunidade: "Confirmado pela comunidade",
  defesa_civil: "Confirmado pela Defesa Civil",
};

export type DadoComOrigem = {
  origem: string;
  fonte?: string | null;
  verificado_em?: string | null;
};

/**
 * RF-09 / DEC-09: todo dado diz se é real, simulado ou pendente, sempre em texto.
 * Dado "real" sem fonte ou sem data cai em "Aguardando confirmação" (proteção da tela).
 */
export function rotuloOrigem({ origem, fonte, verificado_em }: DadoComOrigem) {
  if (origem === "simulado") return "Simulado · dado de demonstração";
  if (origem === "real" && fonte && verificado_em)
    return `Verificado em ${dia(verificado_em)} às ${hora(verificado_em)} · Fonte: ${fonte}`;
  return "Aguardando confirmação";
}

/** Tom da pílula de origem: só dado real verificado fica verde. */
export function tomOrigem(dado: DadoComOrigem) {
  return rotuloOrigem(dado).startsWith("Verificado") ? "verde" : "laranja";
}

/** Mensagem segura para mostrar ao usuário: só erros levantados pelas funções do banco. */
export function mensagemErro(error: { code?: string; message: string }) {
  return error.code === "P0001"
    ? error.message
    : "Algo deu errado. Tente novamente.";
}

export const STATUS_VERIFICACAO: Record<string, string> = {
  pendente: "Aguardando verificação",
  verificado: "Verificado",
  recusado: "Recusado",
};
