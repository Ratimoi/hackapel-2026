import { describe, expect, it } from "vitest";
import { dataHora, prazo } from "./formato";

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
