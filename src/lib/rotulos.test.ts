import { describe, expect, it } from "vitest";
import { mensagemErro } from "@/lib/rotulos";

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
