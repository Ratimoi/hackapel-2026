import { describe, expect, it } from "vitest";
import { mensagemErro, rotuloOrigem, tomOrigem } from "@/lib/rotulos";

describe("rótulos de origem (RF-09, DEC-09)", () => {
  it("marca dado simulado como demonstração", () => {
    expect(rotuloOrigem({ origem: "simulado" })).toBe(
      "Simulado · dado de demonstração",
    );
    expect(tomOrigem({ origem: "simulado" })).toBe("laranja");
  });

  it("dado real cita a data, a hora de Pelotas e a fonte", () => {
    const real = {
      origem: "real",
      fonte: "Defesa Civil",
      verificado_em: "2026-12-12T17:05:00Z",
    };
    expect(rotuloOrigem(real)).toBe(
      "Verificado em 12/12 às 14h · Fonte: Defesa Civil",
    );
    expect(tomOrigem(real)).toBe("verde");
  });

  it.each([
    [{ origem: "pendente" }],
    [{ origem: "real", fonte: null, verificado_em: "2026-12-12T17:05:00Z" }],
    [{ origem: "real", fonte: "Defesa Civil", verificado_em: null }],
    [{ origem: "desconhecida" }],
  ])("sem confirmação completa mostra Aguardando confirmação (%o)", (dado) => {
    expect(rotuloOrigem(dado)).toBe("Aguardando confirmação");
    expect(tomOrigem(dado)).toBe("laranja");
  });
});

describe("mensagemErro", () => {
  it("repassa mensagens levantadas pelas funções do banco", () => {
    expect(
      mensagemErro({
        code: "P0001",
        message: "A quantidade excede o que ainda falta.",
      }),
    ).toBe("A quantidade excede o que ainda falta.");
  });

  it("esconde detalhes de erros inesperados", () => {
    expect(
      mensagemErro({ code: "42P01", message: 'relation "x" does not exist' }),
    ).toBe("Algo deu errado. Tente novamente.");
  });
});
