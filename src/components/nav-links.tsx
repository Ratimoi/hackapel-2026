"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const icones = {
  caixa:
    "m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Zm-9 4.5 9 4.5 9-4.5M12 12v9M7.5 5.25l9 4.5",
  relogio: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2",
  receber: "M12 3v10m-4-4 4 4 4-4M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5",
  grafico: "M4 4v16h17M8 16v-4m5 4V7m5 9v-6",
  reserva: "M6 3h12v18l-6-4-6 4V3Z",
  escudo: "m12 2 8 3v6c0 5-4 8-8 11-4-3-8-6-8-11V5l8-3Zm-4 10 3 3 5-6",
};

export type ItemNav = {
  rotulo: string;
  icone: keyof typeof icones;
  href?: string;
  /** Rotas que também deixam este item destacado. */
  tambem?: string[];
};

function em(atual: string, rota: string) {
  return rota === "/"
    ? atual === "/"
    : atual === rota || atual.startsWith(`${rota}/`);
}

const base =
  "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[13.5px]";

export function NavLinks({ itens }: { itens: ItemNav[] }) {
  const atual = usePathname();
  return (
    <nav
      aria-label="Principal"
      className="vidro pointer-events-auto order-3 flex w-full gap-0.5 overflow-x-auto rounded-full p-1.5 md:order-none min-w-0 md:w-auto md:max-w-[calc(100%-20rem)] lg:max-w-none"
    >
      {itens.map(({ rotulo, icone, href, tambem = [] }) => {
        const conteudo = (
          <>
            <svg
              aria-hidden="true"
              className="size-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={icones[icone]} />
            </svg>
            {rotulo}
          </>
        );
        if (!href)
          // Telas ainda sem rota: aparecem como no mockup, sem link.
          return (
            <span
              key={rotulo}
              aria-disabled="true"
              title="Em breve"
              className={`${base} cursor-default font-medium text-mudo opacity-60`}
            >
              {conteudo}
            </span>
          );
        const ativo = [href, ...tambem].some((r) => em(atual, r));
        return (
          <Link
            key={rotulo}
            href={href}
            aria-current={ativo ? "page" : undefined}
            className={
              ativo
                ? `acao-elevada ${base} bg-laranja-claro font-semibold text-laranja-escuro shadow-[0_2px_8px_rgba(30,45,70,.12)]`
                : `acao-elevada ${base} font-medium text-mudo hover:bg-white/60`
            }
          >
            {conteudo}
          </Link>
        );
      })}
    </nav>
  );
}
