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

// RF-09: todo dado diz se é real, simulado ou pendente de validação.
export const ORIGEM: Record<string, string> = {
  real: "Dado real",
  simulado: "Simulado",
  pendente: "Pendente de validação",
};

/** Mensagem segura para mostrar ao usuário: só erros levantados pelas funções do banco. */
export function mensagemErro(error: { code?: string; message: string }) {
  return error.code === "P0001"
    ? error.message
    : "Algo deu errado. Tente novamente.";
}

export const STATUS_RESERVA: Record<string, string> = {
  reservada: "Aguardando entrega",
  entregue: "Entregue",
  cancelada: "Cancelada",
};

export const STATUS_VERIFICACAO: Record<string, string> = {
  pendente: "Aguardando verificação",
  verificado: "Verificado",
  recusado: "Recusado",
};
