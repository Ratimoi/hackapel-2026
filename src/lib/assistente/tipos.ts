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
  /** Bairro do local (público para todos os tipos). */
  bairro?: string;
  simulado: boolean;
  /** Marcado como urgente por quem coordena o local. */
  urgente?: boolean;
  /** Horas até o pedido vencer (arredondado para baixo). */
  venceEmHoras?: number;
  /** Quanto já foi entregue (só no modo Defesa Civil). */
  entregue?: number;
  meta?: number;
};

/** Tarefa de voluntariado aberta, para a IA citar vagas e horários. */
export type TarefaResumo = {
  titulo: string;
  vagasLivres: number;
  local: string;
  bairro?: string;
  /** Início e fim já formatados no horário de Brasília. */
  quando: string;
  simulado: boolean;
};
