import { describe, expect, it } from "vitest";
import { lerOrigem, ordemDosLocais } from "./ordenar";

describe("lerOrigem", () => {
  it("aceita coordenadas válidas", () => {
    expect(lerOrigem("-31.77", "-52.34")).toEqual({ lat: -31.77, lng: -52.34 });
  });
  it("rejeita ausentes, vazios, não numéricos e fora do intervalo", () => {
    expect(lerOrigem(undefined, "1")).toBeNull();
    expect(lerOrigem("", "")).toBeNull();
    expect(lerOrigem("abc", "1")).toBeNull();
    expect(lerOrigem("91", "0")).toBeNull();
    expect(lerOrigem("0", "181")).toBeNull();
    expect(lerOrigem(["1"], "1")).toBeNull();
  });
});

describe("ordemDosLocais", () => {
  it("segue a primeira aparição de cada local", () => {
    const o = ordemDosLocais([
      { local_id: "b", distancia_km: 5 },
      { local_id: "a", distancia_km: 1 },
      { local_id: "b", distancia_km: 7 },
    ]);
    expect([...o.keys()]).toEqual(["b", "a"]);
    expect(o.get("b")?.posicao).toBe(0);
    expect(o.get("a")?.posicao).toBe(1);
  });

  it("guarda a menor distância do local e aceita local sem distância", () => {
    const o = ordemDosLocais([
      { local_id: "a", distancia_km: null },
      { local_id: "a", distancia_km: 3 },
      { local_id: "a", distancia_km: 2 },
      { local_id: "c", distancia_km: null },
    ]);
    expect(o.get("a")?.distanciaKm).toBe(2);
    expect(o.get("c")?.distanciaKm).toBeNull();
  });

  it("lista vazia não gera locais", () => {
    expect(ordemDosLocais([]).size).toBe(0);
  });
});
