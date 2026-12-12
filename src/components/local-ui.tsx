import { SELO } from "@/lib/rotulos";
import { pinDoTipo } from "./tipo-pin";

const seloCls: Record<string, string> = {
  informado: "bg-[#ecedef] text-texto",
  comunidade: "bg-azul-claro text-azul-escuro",
  defesa_civil: "bg-tinta text-white",
};

export function Selo({ selo }: { selo: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${seloCls[selo] ?? seloCls.informado}`}
    >
      {SELO[selo] ?? selo}
    </span>
  );
}

/** Círculo com a letra do tipo do local (C, R ou A). */
export function Icone({
  tipo,
  tamanho = "md",
}: {
  tipo: string;
  tamanho?: "sm" | "md" | "lg";
}) {
  const { letra, cor } = pinDoTipo(tipo);
  if (tamanho === "lg")
    return (
      <span
        className="flex h-14 w-14 flex-none items-center justify-center rounded-full text-[22px] font-bold text-white"
        style={{ background: cor }}
      >
        {letra}
      </span>
    );
  if (tamanho === "sm")
    return (
      <span
        className="flex h-8 w-8 flex-none items-center justify-center rounded-full text-xs font-bold text-white"
        style={{ background: cor }}
      >
        {letra}
      </span>
    );
  return (
    <span
      className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-white text-[15px] font-bold shadow-[0_2px_6px_rgba(30,45,70,.12)]"
      style={{ color: cor }}
    >
      {letra}
    </span>
  );
}
