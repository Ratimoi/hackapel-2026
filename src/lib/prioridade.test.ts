import { describe, expect, it } from "vitest";
import { calcularPrioridade } from "./prioridade";

const agora = Date.UTC(2026, 11, 13, 12);
const em = (h: number) => agora + h * 3_600_000;

describe("calcularPrioridade", () => {
  it("urgente, com déficit e prazo curto: alta e explica os três fatores", () => {
    const p = calcularPrioridade(
      {
        urgente: true,
        meta: 100,
        entregue: 0,
        reservado: 10,
        validadeMs: em(6),
      },
      agora,
    );
    expect(p.nivel).toBe("alta");
    expect(p.motivos).toHaveLength(3);
    expect(p.justificativa).toContain("faltam 90 de 100");
  });

  it("meta coberta, sem urgência, prazo longo: baixa", () => {
    const p = calcularPrioridade(
      {
        urgente: false,
        meta: 10,
        entregue: 4,
        reservado: 6,
        validadeMs: em(200),
      },
      agora,
    );
    expect(p.nivel).toBe("baixa");
    expect(p.justificativa).toContain("já está coberta");
  });

  it("déficit grande sem urgência nem prazo próximo: média", () => {
    const p = calcularPrioridade(
      {
        urgente: false,
        meta: 50,
        entregue: 0,
        reservado: 0,
        validadeMs: em(48),
      },
      agora,
    );
    expect(p.nivel).toBe("media");
  });

  it("meta inválida: avisa dados insuficientes, sem pontuação", () => {
    const p = calcularPrioridade(
      { urgente: true, meta: 0, entregue: 0, reservado: 0, validadeMs: em(1) },
      agora,
    );
    expect(p.pontos).toBeNull();
    expect(p.incompleta).toBe(true);
  });

  it("sem prazo: calcula, mas marca como incompleta", () => {
    const p = calcularPrioridade(
      { urgente: false, meta: 10, entregue: 0, reservado: 0, validadeMs: null },
      agora,
    );
    expect(p.incompleta).toBe(true);
    expect(p.justificativa).toContain("Sem prazo informado");
  });

  it("reservas acima da meta não geram saldo negativo", () => {
    const p = calcularPrioridade(
      {
        urgente: false,
        meta: 10,
        entregue: 5,
        reservado: 9,
        validadeMs: em(10),
      },
      agora,
    );
    expect(p.pontos).toBeGreaterThanOrEqual(0);
  });

  it("pesos configuráveis mudam o resultado", () => {
    const e = {
      urgente: true,
      meta: 10,
      entregue: 10,
      reservado: 0,
      validadeMs: em(500),
    };
    const a = calcularPrioridade(e, agora, {
      urgencia: 1,
      deficit: 0,
      prazo: 0,
    });
    const b = calcularPrioridade(e, agora, {
      urgencia: 0,
      deficit: 1,
      prazo: 0,
    });
    expect(a.nivel).toBe("alta");
    expect(b.nivel).toBe("baixa");
  });
});
