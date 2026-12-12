const FUSO = "America/Sao_Paulo";

/** Data e hora no fuso de Pelotas (o servidor da Vercel roda em UTC). */
export function dataHora(valor: string | Date) {
  return new Date(valor).toLocaleString("pt-BR", {
    timeZone: FUSO,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "em 3 h", "em 25 min", "vencido": para validade de pedidos e reservas. */
export function prazo(valor: string | Date, agora = Date.now()) {
  const min = Math.round((+new Date(valor) - agora) / 60_000);
  if (min <= 0) return "vencido";
  if (min < 60) return `em ${min} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `em ${h} h`;
  return `em ${Math.round(h / 24)} dias`;
}

/** Instante atual; isolado aqui para os componentes de servidor não chamarem `Date.now` direto. */
export const agora = () => Date.now();
