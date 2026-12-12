import { describe, expect, it } from "vitest";
import { interpretar, MensagemInvalida, proximaData } from "./mensagem";

// quarta-feira, 10h
const AGORA = new Date(2026, 11, 16, 10, 0, 0);

describe("mensagens LoRa", () => {
  it("NOVO cria alojamento com capacidade", () => {
    expect(
      interpretar("NOVO;ALOJ;R GOMES CARNEIRO 1200 NAVEGANTES;83P", AGORA),
    ).toEqual({
      cmd: "NOVO",
      tipo: "alojamento",
      nome: "Alojamento (rádio), 83 pessoas",
      endereco: "R gomes carneiro 1200 navegantes",
    });
  });

  it("NEC aceita vários itens e a marca de urgência", () => {
    expect(interpretar("NEC;L12;ARROZ 15KG;AGUA 100L;URG", AGORA)).toEqual({
      cmd: "NEC",
      codigo: "L12",
      itens: [
        { item: "Arroz (kg)", meta: 15 },
        { item: "Agua (l)", meta: 100 },
      ],
      urgente: true,
    });
  });

  it("TAREFA calcula a próxima data do dia da semana", () => {
    const c = interpretar("TAREFA;L12;LIMPEZA;10P;SAB 9H", AGORA);
    expect(c).toMatchObject({ cmd: "TAREFA", titulo: "Limpeza", vagas: 10 });
    if (c.cmd === "TAREFA") {
      expect(c.inicio.getDay()).toBe(6);
      expect(c.inicio.getHours()).toBe(9);
      expect(c.inicio > AGORA).toBe(true);
    }
  });

  it("dia e hora que já passaram hoje vão para a semana seguinte", () => {
    const d = proximaData("QUA", 9, AGORA);
    expect(d.getDay()).toBe(3);
    expect(+d - +AGORA).toBeGreaterThan(6 * 24 * 3600 * 1000);
  });

  it("OK leva o código e o item", () => {
    expect(interpretar("ok;l12;arroz", AGORA)).toEqual({
      cmd: "OK",
      codigo: "L12",
      item: "arroz",
    });
  });

  it.each([
    "",
    "FOO;L1",
    "NOVO;XYZ;Rua A;10P",
    "NOVO;ALOJ;;10P",
    "NEC;12;ARROZ 5KG",
    "NEC;L1;ARROZ",
    "NEC;L1;URG",
    "NEC;L1;ARROZ 0KG",
    "TAREFA;L1;LIMPEZA;0P;SAB 9H",
    "TAREFA;L1;LIMPEZA;5P;XXX 9H",
    "TAREFA;L1;LIMPEZA;5P;SAB 25H",
    "OK;L1;",
  ])("recusa %j", (texto) => {
    expect(() => interpretar(texto, AGORA)).toThrow(MensagemInvalida);
  });
});
