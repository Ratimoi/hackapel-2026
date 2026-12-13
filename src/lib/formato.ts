const FUSO = "America/Sao_Paulo";

/** Ajusta apenas a inicial do texto exibido, preservando siglas e nomes. */
export function inicialMaiuscula(texto: string) {
  return texto.replace(/^\s*\S/u, (inicio) =>
    inicio.toLocaleUpperCase("pt-BR"),
  );
}

/** Data e hora no fuso de Pelotas (o servidor roda em UTC). */
export function dataHora(valor: string | Date) {
  return new Date(valor).toLocaleString("pt-BR", {
    timeZone: FUSO,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "14:32": hora e minuto no fuso de Pelotas, para o carimbo de atualização. */
export function horaMinuto(valor: string | Date | number) {
  return new Date(valor).toLocaleTimeString("pt-BR", {
    timeZone: FUSO,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

/** "12/12" */
export function dia(valor: string | Date) {
  return new Date(valor).toLocaleDateString("pt-BR", {
    timeZone: FUSO,
    day: "2-digit",
    month: "2-digit",
  });
}

/** "14h" */
export function hora(valor: string | Date) {
  const h = new Date(valor).toLocaleString("pt-BR", {
    timeZone: FUSO,
    hour: "2-digit",
    hourCycle: "h23",
  });
  return `${h}h`;
}

/** "sáb., 12/12, 09:00" */
export function dataCurta(valor: string | Date) {
  return new Date(valor).toLocaleString("pt-BR", {
    timeZone: FUSO,
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "Expira em 8 h" / "Expira em 2 dias": quanto falta para a necessidade vencer. */
export function rotuloExpira(validadeIso: string, agoraMs: number): string {
  const restante = +new Date(validadeIso) - agoraMs;
  if (restante <= 0) return "Expirado";
  const horas = Math.max(1, Math.floor(restante / 3_600_000));
  if (horas < 24) return `Expira em ${horas} h`;
  const dias = Math.floor(horas / 24);
  return `Expira em ${dias} ${dias === 1 ? "dia" : "dias"}`;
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
