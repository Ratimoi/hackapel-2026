export type Coordenada = { lat: number; lng: number };

/** Lê lat/lng da URL; devolve null se faltarem ou forem inválidos. */
export function lerOrigem(
  lat: string | string[] | undefined,
  lng: string | string[] | undefined,
): Coordenada | null {
  if (typeof lat !== "string" || typeof lng !== "string") return null;
  if (lat.trim() === "" || lng.trim() === "") return null;
  const la = Number(lat);
  const ln = Number(lng);
  if (!Number.isFinite(la) || !Number.isFinite(ln)) return null;
  if (Math.abs(la) > 90 || Math.abs(ln) > 180) return null;
  return { lat: la, lng: ln };
}

type LinhaAtiva = { local_id: string; distancia_km: number | null };

/**
 * RF-03: a ordem vem do banco (`necessidades_ativas`: urgentes primeiro, depois
 * mais perto, depois vencimento). Aqui só se traduz essa ordem de necessidades
 * para locais: vale a primeira aparição de cada local e a menor distância dele.
 */
export function ordemDosLocais(linhas: LinhaAtiva[]) {
  const ordem = new Map<
    string,
    { posicao: number; distanciaKm: number | null }
  >();
  for (const l of linhas) {
    const atual = ordem.get(l.local_id);
    if (!atual) {
      ordem.set(l.local_id, {
        posicao: ordem.size,
        distanciaKm: l.distancia_km,
      });
    } else if (
      l.distancia_km !== null &&
      (atual.distanciaKm === null || l.distancia_km < atual.distanciaKm)
    ) {
      atual.distanciaKm = l.distancia_km;
    }
  }
  return ordem;
}
