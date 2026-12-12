/**
 * Limite simples de requisições por visitante, em memória.
 * Na Vercel cada instância tem sua própria memória, então é uma proteção
 * aproximada da cota gratuita, não uma garantia.
 */
export function criarLimitador(maximo: number, janelaMs: number) {
  const acessos = new Map<string, number[]>();

  return function permitir(chave: string, agora = Date.now()): boolean {
    const recentes = (acessos.get(chave) ?? []).filter(
      (t) => agora - t < janelaMs,
    );
    if (recentes.length >= maximo) {
      acessos.set(chave, recentes);
      return false;
    }
    recentes.push(agora);
    acessos.set(chave, recentes);
    return true;
  };
}
