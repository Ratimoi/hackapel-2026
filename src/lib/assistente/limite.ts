/**
 * Limite simples de requisições por visitante, em memória.
 * No Render cada instância tem sua própria memória, então é uma proteção
 * aproximada da cota gratuita, não uma garantia. Para limite global, use uma
 * regra de rate limit no proxy à frente do servidor.
 */
const MAX_CHAVES = 500;

export function criarLimitador(maximo: number, janelaMs: number) {
  const acessos = new Map<string, number[]>();

  return function permitir(chave: string, agora = Date.now()): boolean {
    // Evita crescimento sem limite: descarta quem não acessa dentro da janela.
    if (acessos.size > MAX_CHAVES) {
      for (const [k, ts] of acessos) {
        if (!ts.some((t) => agora - t < janelaMs)) acessos.delete(k);
      }
    }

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
