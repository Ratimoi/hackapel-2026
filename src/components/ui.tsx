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
        className="h-2 w-full overflow-hidden rounded bg-zinc-200"
      >
        <div className="h-full bg-emerald-600" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1 text-xs text-zinc-600">
        {entregue} de {meta} entregues · faltam {Math.max(0, meta - entregue)}
      </p>
    </div>
  );
}

export function Etiqueta({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded border border-zinc-400 px-1.5 py-0.5 text-xs text-zinc-800">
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
    <label className="flex flex-col gap-1 text-sm">
      {rotulo}
      {children}
    </label>
  );
}

export const inputCls = "rounded border border-zinc-300 px-3 py-2 text-base";
export const botaoCls =
  "rounded bg-black px-4 py-3 text-white disabled:opacity-50";
export const botaoSecCls =
  "rounded border border-zinc-300 px-4 py-3 disabled:opacity-50";
