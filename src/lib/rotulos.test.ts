import { describe, expect, it } from "vitest";
import { mensagemErro, ORIGEM } from "@/lib/rotulos";

describe("rótulos de origem (RF-09)", () => {
  it.each([
    ["simulado", "Simulado"],
    ["real", "Dado real"],
    ["pendente", "Pendente de validação"],
  ])("exibe a origem %s como %s", (origem, rotulo) => {
    expect(ORIGEM[origem]).toBe(rotulo);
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
