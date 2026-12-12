import Link from "next/link";

export function Progresso({
  meta,
  entregue,
}: {
  meta: number;
  entregue: number;
}) {
  const pct = Math.min(100, Math.round((entregue / meta) * 100));
  return (
    <div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={meta}
        aria-valuenow={entregue}
        className="h-2 w-full overflow-hidden rounded-full bg-black/10"
      >
        <div
          className={`h-full ${pct >= 100 ? "bg-verde" : "bg-azul"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-mudo">
        {entregue} de {meta} entregues ·{" "}
        {meta - entregue > 0 ? `faltam ${meta - entregue}` : "meta atingida"}
      </p>
    </div>
  );
}

export function Etiqueta({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#ecedef] px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-texto">
      {children}
    </span>
  );
}

export function Campo({
  rotulo,
  children,
}: {
  rotulo: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-semibold text-texto">
      {rotulo}
      {children}
    </label>
  );
}

export const inputCls =
  "min-h-12 rounded-[14px] border-[1.5px] border-black/15 bg-white px-3.5 text-[14.5px] font-normal text-tinta focus:border-azul focus:outline-none focus:ring-4 focus:ring-azul/15";
export const botaoCls =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-azul px-5 text-[14.5px] font-semibold text-white hover:bg-azul-escuro disabled:opacity-50";
export const botaoSecCls =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 text-[14.5px] font-semibold text-tinta shadow-[0_1px_4px_rgba(30,45,70,.14)] disabled:opacity-50";
export const cartaoCls =
  "rounded-[22px] bg-white p-3.5 shadow-[0_2px_10px_rgba(30,45,70,.07)]";

type Tom = "azul" | "verde" | "laranja" | "vermelho" | "cinza";
const tons: Record<Tom, string> = {
  azul: "bg-azul-claro text-azul-escuro",
  verde: "bg-verde-claro text-verde",
  laranja: "bg-laranja-claro text-laranja",
  vermelho: "bg-vermelho-claro text-vermelho-escuro",
  cinza: "bg-[#ecedef] text-texto",
};

/** Pílula colorida. O texto sempre diz o estado: a cor nunca é a única pista. */
export function Pilula({
  tom = "cinza",
  children,
}: {
  tom?: Tom;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${tons[tom]}`}
    >
      {children}
    </span>
  );
}

/** Estrutura comum das telas internas, abaixo do nav flutuante. */
export function Pagina({
  titulo,
  subtitulo,
  voltar,
  children,
  largura = "max-w-xl",
}: {
  titulo: string;
  subtitulo?: string;
  voltar?: { href: string; rotulo: string };
  children: React.ReactNode;
  largura?: string;
}) {
  return (
    <main
      className={`mx-auto flex w-full ${largura} flex-1 flex-col gap-4 px-4 pt-3 pb-16`}
    >
      <div>
        {voltar && (
          <Link
            href={voltar.href}
            className="mb-2 inline-block text-[13px] font-semibold text-azul hover:underline"
          >
            ← {voltar.rotulo}
          </Link>
        )}
        <h1 className="text-[28px] leading-tight font-bold text-tinta">
          {titulo}
        </h1>
        {subtitulo && <p className="mt-1 text-[15px] text-mudo">{subtitulo}</p>}
      </div>
      {children}
    </main>
  );
}

export function Aviso({
  erro,
  mensagem,
}: {
  erro?: string;
  mensagem?: string;
}) {
  return (
    <>
      {erro && (
        <p
          role="alert"
          className="rounded-2xl bg-vermelho-claro px-4 py-3 text-sm font-medium text-vermelho-escuro"
        >
          {erro}
        </p>
      )}
      {mensagem && (
        <p
          role="status"
          className="rounded-2xl bg-verde-claro px-4 py-3 text-sm font-medium text-verde"
        >
          {mensagem}
        </p>
      )}
    </>
  );
}

export function Vazio({
  titulo,
  children,
}: {
  titulo: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-[22px] bg-white p-6 text-center shadow-[0_2px_10px_rgba(30,45,70,.07)]">
      <p className="text-base font-semibold text-tinta">{titulo}</p>
      {children && <div className="mt-1 text-sm text-mudo">{children}</div>}
    </div>
  );
}
