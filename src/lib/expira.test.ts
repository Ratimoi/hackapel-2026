import { describe, expect, it } from "vitest";
import { rotuloExpira } from "./expira";

const agora = Date.parse("2026-12-12T12:00:00Z");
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
