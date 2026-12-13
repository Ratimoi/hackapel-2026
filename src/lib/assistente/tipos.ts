/** Contrato do assistente, compartilhado entre a rota e o front. */

export type Papel = "usuario" | "assistente";

export type Mensagem = { papel: Papel; texto: string };

export type PedidoAssistente = {
  pergunta: string;
  /** Últimas mensagens da conversa, da mais antiga para a mais nova. */
  historico?: Mensagem[];
};

/** `ia`: resposta gerada pelo modelo. `faq`: resposta fixa (plano B). */
type FonteResposta = "ia" | "faq";

export type RespostaAssistente = { resposta: string; fonte: FonteResposta };

/** Necessidade ativa resumida, para a IA responder com dados reais. */
export type NecessidadeResumo = {
  item: string;
  falta: number;
  unidade: string;
  local: string;
  /** `ponto_coleta`, `area_recuperacao` ou `alojamento`. */
  tipo?: string;
  /** Só de ponto de coleta (DEC-14). */
  endereco?: string;
  simulado: boolean;
};
