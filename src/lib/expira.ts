/** "Expira em 8 h" / "Expira em 2 dias": quanto falta para a necessidade vencer. */
export function rotuloExpira(validadeIso: string, agoraMs: number): string {
  const restante = +new Date(validadeIso) - agoraMs;
  if (restante <= 0) return "Expirado";
  const horas = Math.max(1, Math.floor(restante / 3_600_000));
  if (horas < 24) return `Expira em ${horas} h`;
  const dias = Math.floor(horas / 24);
  return `Expira em ${dias} ${dias === 1 ? "dia" : "dias"}`;
}
