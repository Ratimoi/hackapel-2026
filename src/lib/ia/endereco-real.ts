import type { LocalEntrada } from "./tipos";

/** Linha devolvida por `local_completo` (só Defesa Civil e coordenadores). */
export type EnderecoReal = {
  r_endereco: string | null;
  r_lat: number | null;
  r_lng: number | null;
};

/**
 * DEC-14: alojamento e área em recuperação guardam na tabela pública só o bairro (ou a
 * rua sem número) e a coordenada do bairro. Comparar esses valores acusa "duplicado a
 * 0 m" entre locais diferentes do mesmo bairro. Aqui o painel da Defesa Civil troca
 * pelo endereço real; sem ele, o local fica marcado como aproximado.
 * O endereço real só entra nas regras: a instrução da IA leva nomes e números.
 */
export function comEnderecoReal(
  locais: LocalEntrada[],
  reais: ReadonlyMap<string, EnderecoReal | null>,
): LocalEntrada[] {
  return locais.map((l) => {
    if (l.tipo === "ponto_coleta") return l;
    const real = reais.get(l.id);
    if (!real) return { ...l, aproximado: true };
    return {
      ...l,
      endereco: real.r_endereco ?? l.endereco,
      lat: real.r_lat ?? l.lat,
      lng: real.r_lng ?? l.lng,
      aproximado: real.r_lat === null || real.r_lng === null,
    };
  });
}
