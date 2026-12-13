/**
 * RF-13: confirmações de entrega feitas sem internet ficam guardadas neste
 * aparelho (localStorage) e são enviadas quando a conexão volta. Cada uma leva a
 * chave de idempotência do #99: reenviar não entrega duas vezes.
 * Só código e chave: nada de dado pessoal fica salvo.
 */
export type Pendente = { codigo: string; chave: string; quando: number };

const ARMAZEM = "pelotas-resiliente:entregas-pendentes";

export function lerFila(): Pendente[] {
  try {
    const salvo = JSON.parse(localStorage.getItem(ARMAZEM) ?? "[]");
    return Array.isArray(salvo)
      ? salvo.filter(
          (p): p is Pendente =>
            typeof p?.codigo === "string" &&
            typeof p?.chave === "string" &&
            typeof p?.quando === "number",
        )
      : [];
  } catch {
    return [];
  }
}

function salvar(fila: Pendente[]) {
  localStorage.setItem(ARMAZEM, JSON.stringify(fila));
}

/** Guarda a confirmação; o mesmo código não entra duas vezes. */
export function enfileirar(p: Pendente) {
  const fila = lerFila();
  if (!fila.some((f) => f.codigo === p.codigo)) salvar([...fila, p]);
}

export function remover(chave: string) {
  salvar(lerFila().filter((f) => f.chave !== chave));
}
