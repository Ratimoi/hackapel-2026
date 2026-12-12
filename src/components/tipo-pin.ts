// Cada tipo de local tem uma letra e uma cor, iguais nos pinos e nas listas.
export const PIN_TIPO: Record<string, { letra: string; cor: string }> = {
  ponto_coleta: { letra: "C", cor: "#0F6FDB" },
  area_recuperacao: { letra: "R", cor: "#0E8A5A" },
  alojamento: { letra: "A", cor: "#B45F06" },
};

export function pinDoTipo(tipo: string) {
  return PIN_TIPO[tipo] ?? { letra: "?", cor: "#15171A" };
}
