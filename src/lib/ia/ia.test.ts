import { describe, expect, it, vi } from "vitest";
import { pareceMedicamento } from "./medicamento";
import {
  agruparZonas,
  bairroDe,
  gerarPanorama,
  montarInstrucaoPanorama,
  montarPanorama,
  resumoCurto,
  textoPorRegras,
} from "./panorama";
import { comEnderecoReal } from "./endereco-real";
import { detectarSinais, semelhanca } from "./sinais";
import type { LocalEntrada, NecessidadeEntrada } from "./tipos";

const AGORA = Date.parse("2026-12-12T12:00:00Z");
const AMANHA = "2026-12-13T10:00:00Z";
const SEMANA = "2026-12-19T12:00:00Z";

let seq = 0;
function nec(
  item: string,
  meta: number,
  entregue = 0,
  extra: Partial<NecessidadeEntrada> = {},
): NecessidadeEntrada {
  return {
    id: `n${++seq}`,
    item,
    categoria: "geral",
    meta,
    entregue,
    status: "ativa",
    validade: SEMANA,
    ...extra,
  };
}

function local(
  id: string,
  nome: string,
  lat: number | null,
  lng: number | null,
  necessidades: NecessidadeEntrada[] = [],
  extra: Partial<LocalEntrada> = {},
): LocalEntrada {
  return {
    id,
    nome,
    tipo: "ponto_coleta",
    endereco: null,
    lat,
    lng,
    status: "ativo",
    origem: "simulado",
    necessidades,
    ...extra,
  };
}

// Duas regiões de Pelotas a uns 4 km uma da outra.
const centro = { lat: -31.7654, lng: -52.3376 };
const laranjal = { lat: -31.7745, lng: -52.2268 };

describe("pareceMedicamento", () => {
  it.each(["Remédio de pressão", "insulina", "Dipirona 500mg", "xarope"])(
    "reconhece %s",
    (item) => expect(pareceMedicamento(item)).toBe(true),
  );
  it("respeita a categoria", () => {
    expect(pareceMedicamento("kit", "medicamento")).toBe(true);
  });
  it("não confunde itens comuns", () => {
    expect(pareceMedicamento("Água mineral")).toBe(false);
    expect(pareceMedicamento("Fraldas G")).toBe(false);
  });
});

describe("detectarSinais", () => {
  it("acha local duplicado por nome parecido e perto", () => {
    const sinais = detectarSinais([
      local("a", "Ginásio Municipal", centro.lat, centro.lng),
      local("b", "Ginasio municipal", centro.lat + 0.0005, centro.lng),
      local("c", "Paróquia São Francisco", laranjal.lat, laranjal.lng),
    ]);
    expect(sinais).toHaveLength(1);
    expect(sinais[0]).toMatchObject({ tipo: "duplicado", ids: ["a", "b"] });
    expect(sinais[0].explicacao).toMatch(/m um do outro/);
  });

  it("não marca locais diferentes no mesmo bairro", () => {
    expect(
      detectarSinais([
        local("a", "Ginásio Municipal", centro.lat, centro.lng),
        local("b", "Escola Ferreira Vianna", centro.lat + 0.0005, centro.lng),
      ]),
    ).toEqual([]);
  });

  it("acha pedido muito acima da mediana do mesmo item", () => {
    const alto = nec("Arroz", 5000);
    const sinais = detectarSinais([
      local("a", "Local A", centro.lat, centro.lng, [nec("arroz", 100)]),
      local("b", "Local B", laranjal.lat, laranjal.lng, [nec("Arroz", 120)]),
      local("c", "Local C", null, null, [nec("Arroz", 80), alto], {
        endereco: "Rua X",
      }),
    ]);
    expect(sinais).toEqual([
      expect.objectContaining({ tipo: "fora_do_padrao", ids: [alto.id] }),
    ]);
  });

  it("ignora medicamentos", () => {
    expect(
      detectarSinais([
        local("a", "Local A", centro.lat, centro.lng, [nec("Remédio X", 5000)]),
      ]),
    ).toEqual([]);
  });

  it("semelhança vai de 0 a 1", () => {
    expect(semelhanca("Ginásio", "ginasio")).toBe(1);
    expect(semelhanca("abc", "xyz")).toBe(0);
  });
});

describe("panorama por zona", () => {
  const locais = [
    local("a", "Ginásio Municipal", centro.lat, centro.lng, [
      nec("Água", 100, 30, { validade: AMANHA }),
      nec("Insulina", 5, 0, { categoria: "medicamento" }),
    ]),
    local(
      "b",
      "Escola Fragata",
      centro.lat + 0.005,
      centro.lng,
      [nec("Colchão", 20, 20)],
      { tipo: "alojamento" },
    ),
    local("c", "Paróquia do Laranjal", laranjal.lat, laranjal.lng, [
      nec("Roupa M", 10, 9),
    ]),
    local("d", "Removido", centro.lat, centro.lng, [], { status: "removido" }),
  ];

  it("agrupa locais próximos na mesma zona", () => {
    const zonas = agruparZonas(locais.slice(0, 3));
    expect(zonas.map((z) => z.map((l) => l.id).sort())).toEqual([
      ["a", "b"],
      ["c"],
    ]);
  });

  it("resume cada zona e põe a mais crítica primeiro", () => {
    const p = montarPanorama(locais, AGORA);
    expect(p.zonas).toHaveLength(2);
    const [critica, outra] = p.zonas;
    expect(critica).toMatchObject({
      nome: "Região de Ginásio Municipal",
      locais: 2,
      alojamentos: 1,
      pedidosAbertos: 1,
      pedidosMedicamento: 1,
      percentualAtendido: 30,
      vencendo24h: 1,
      simulado: true,
    });
    expect(critica.criticos[0]).toEqual({
      item: "Água",
      local: "Ginásio Municipal",
      falta: 70,
    });
    expect(outra.percentualAtendido).toBe(90);
  });

  it("texto por regras cita números e avisa sobre medicamentos", () => {
    const texto = textoPorRegras(montarPanorama(locais, AGORA));
    expect(texto).toMatch(/30% atendido/);
    expect(texto).toMatch(/medicamento aguardam a Defesa Civil/);
  });

  it("a instrução da IA nunca leva medicamentos", () => {
    const instrucao = montarInstrucaoPanorama(montarPanorama(locais, AGORA));
    expect(instrucao).not.toMatch(/Insulina/i);
    expect(instrucao).toMatch(/Água \(faltam 70/);
  });

  it("usa o texto da IA quando ela responde", async () => {
    const gerar = vi
      .fn()
      .mockResolvedValue("Região do centro é a mais crítica.");
    const r = await gerarPanorama(locais, gerar, AGORA);
    expect(r).toMatchObject({
      origem: "ia",
      explicacao: "Região do centro é a mais crítica.",
    });
    expect(r.saida.zonas).toHaveLength(2);
  });

  it("cai nas regras com timeout ou sem chave", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const timeout = vi
      .fn()
      .mockRejectedValue(new DOMException("timeout", "TimeoutError"));
    const r = await gerarPanorama(locais, timeout, AGORA);
    expect(r.origem).toBe("regras");
    expect(r.explicacao).toMatch(/Região de Ginásio Municipal/);
  });

  it("sem locais não chama a IA", async () => {
    const gerar = vi.fn();
    const r = await gerarPanorama([], gerar, AGORA);
    expect(gerar).not.toHaveBeenCalled();
    expect(r.explicacao).toBe("Nenhum local ativo no momento.");
  });
});

describe("endereço real da DEC-14 (Defesa Civil)", () => {
  // Alojamento e área do mesmo bairro: na tabela pública, mesmo ponto e mesmo texto.
  const publicos = [
    local("aloj", "Escola do Laranjal", laranjal.lat, laranjal.lng, [], {
      tipo: "alojamento",
      endereco: "Laranjal",
    }),
    local("area", "Avenida do Laranjal", laranjal.lat, laranjal.lng, [], {
      tipo: "area_recuperacao",
      endereco: "Laranjal",
    }),
  ];

  it("com os valores públicos, acusaria duplicado a 0 m", () => {
    expect(detectarSinais(publicos)).toHaveLength(1);
  });

  it("com o endereço real, não acusa locais distantes", () => {
    const reais = new Map([
      [
        "aloj",
        { r_endereco: "Rua A, 10, Laranjal", r_lat: -31.77, r_lng: -52.23 },
      ],
      [
        "area",
        { r_endereco: "Av. B, Laranjal", r_lat: -31.78, r_lng: -52.215 },
      ],
    ]);
    expect(detectarSinais(comEnderecoReal(publicos, reais))).toEqual([]);
  });

  it("sem o endereço real, não compara distância nem endereço aproximados", () => {
    const locais = comEnderecoReal(publicos, new Map());
    expect(locais.every((l) => l.aproximado)).toBe(true);
    expect(detectarSinais(locais)).toEqual([]);
  });

  it("ainda acha duplicado de verdade pelo endereço real", () => {
    const mesmo = {
      r_endereco: "Rua A, 10, Laranjal",
      r_lat: -31.77,
      r_lng: -52.23,
    };
    const sinais = detectarSinais(
      comEnderecoReal(
        [
          { ...publicos[0], nome: "Escola do Laranjal" },
          {
            ...publicos[1],
            id: "aloj2",
            nome: "Escola Laranjal",
            tipo: "alojamento",
          },
        ],
        new Map([
          ["aloj", mesmo],
          ["aloj2", mesmo],
        ]),
      ),
    );
    expect(sinais).toHaveLength(1);
  });

  it("ponto de coleta continua com o endereço público, que já é o completo", () => {
    const ponto = local("p", "Ginásio", centro.lat, centro.lng);
    expect(comEnderecoReal([ponto], new Map())[0]).toEqual(ponto);
  });

  it("a instrução da IA não leva o endereço real", () => {
    const reais = new Map([
      [
        "aloj",
        { r_endereco: "Rua A, 10, Laranjal", r_lat: -31.77, r_lng: -52.23 },
      ],
      [
        "area",
        { r_endereco: "Av. B, Laranjal", r_lat: -31.78, r_lng: -52.215 },
      ],
    ]);
    const instrucao = montarInstrucaoPanorama(
      montarPanorama(comEnderecoReal(publicos, reais), AGORA),
    );
    expect(instrucao).not.toMatch(/Rua A|Av\. B|-31\.77/);
  });
});

describe("painel legível (#123)", () => {
  it("acha o bairro como o banco", () => {
    expect(bairroDe("Rua Almirante Barroso, bairro Porto")).toBe("Porto");
    expect(bairroDe("Rua Exemplo, s/n, Centro")).toBe("Centro");
    expect(bairroDe("Bairro Laranjal")).toBe("Laranjal");
    expect(bairroDe("Navegantes")).toBe("Navegantes");
    expect(bairroDe("Bairro não informado")).toBeNull();
    expect(bairroDe(null)).toBeNull();
  });

  it("dá nome à zona pelos bairros, do mais frequente ao menos", () => {
    const p = montarPanorama(
      [
        local("a", "Salão", centro.lat, centro.lng, [nec("Água", 10)], {
          endereco: "Rua A, bairro Porto",
        }),
        local("b", "Escola", centro.lat + 0.001, centro.lng, [], {
          endereco: "Rua B, bairro Porto",
        }),
        local("c", "Clube", centro.lat + 0.002, centro.lng, [], {
          endereco: "Navegantes",
        }),
      ],
      AGORA,
    );
    expect(p.zonas[0].nome).toBe("Porto e Navegantes");
  });

  it("sem bairro, continua com o local de referência", () => {
    const p = montarPanorama(
      [local("a", "Ginásio", centro.lat, centro.lng, [nec("Água", 10)])],
      AGORA,
    );
    expect(p.zonas[0].nome).toBe("Região de Ginásio");
  });

  it("resumo curto tem no máximo 3 frases e os números principais", () => {
    const p = montarPanorama(
      [
        local("a", "Ginásio", centro.lat, centro.lng, [
          nec("Água", 100, 10, { validade: AMANHA }),
        ]),
        local("b", "Paróquia", laranjal.lat, laranjal.lng, [
          nec("Arroz", 10, 9),
        ]),
      ],
      AGORA,
    );
    const texto = resumoCurto(p);
    expect(texto.match(/\./g)?.length ?? 0).toBeLessThanOrEqual(3);
    expect(texto).toMatch(/10% atendido/);
    expect(texto).toMatch(/1 pedido\(s\) vencem em até 24 h/);
    expect(texto).toMatch(/Nenhum sinal/);
  });
});
