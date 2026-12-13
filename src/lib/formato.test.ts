import { describe, expect, it } from "vitest";
import {
  dataCurta,
  dataHora,
  dia,
  horaMinuto,
  prazo,
  rotuloExpira,
} from "./formato";

const agora = Date.parse("2026-12-12T12:00:00Z");

describe("prazo", () => {
  it("usa minutos, horas e dias", () => {
    expect(prazo("2026-12-12T12:25:00Z", agora)).toBe("em 25 min");
    expect(prazo("2026-12-12T15:00:00Z", agora)).toBe("em 3 h");
    expect(prazo("2026-12-16T12:00:00Z", agora)).toBe("em 4 dias");
  });
  it("marca vencido", () => {
    expect(prazo("2026-12-12T11:00:00Z", agora)).toBe("vencido");
  });
});

describe("dataHora", () => {
  it("formata no fuso de Pelotas, não no do servidor", () => {
    expect(dataHora("2026-12-12T15:00:00Z")).toContain("12:00");
  });
});

const daqui = (h: number) => new Date(agora + h * 3_600_000).toISOString();

describe("rotuloExpira", () => {
  it("mostra horas quando faltam menos de 24 h", () => {
    expect(rotuloExpira(daqui(8), agora)).toBe("Expira em 8 h");
    expect(rotuloExpira(daqui(0.2), agora)).toBe("Expira em 1 h");
  });
  it("mostra dias a partir de 24 h", () => {
    expect(rotuloExpira(daqui(24), agora)).toBe("Expira em 1 dia");
    expect(rotuloExpira(daqui(60), agora)).toBe("Expira em 2 dias");
  });
  it("marca o que já venceu", () => {
    expect(rotuloExpira(daqui(-1), agora)).toBe("Expirado");
  });
});

describe("dia e dataCurta", () => {
  it("usam o fuso de Pelotas", () => {
    expect(dia("2026-12-13T01:00:00Z")).toBe("12/12");
    expect(dataCurta("2026-12-12T15:00:00Z")).toContain("12:00");
  });
});

describe("horaMinuto", () => {
  it("mostra hora e minuto no fuso de Pelotas", () => {
    expect(horaMinuto(Date.UTC(2026, 11, 13, 17, 5))).toBe("14:05");
  });
});
