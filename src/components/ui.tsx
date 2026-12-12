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
        <div className="h-full bg-azul" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1 text-xs text-mudo">
        {entregue} de {meta} entregues · faltam {Math.max(0, meta - entregue)}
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
