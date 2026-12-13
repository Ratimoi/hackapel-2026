"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type ItemNav = {
  rotulo: string;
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
  "whitespace-nowrap rounded-full px-4 py-2 text-[13.5px] font-medium text-[#555b62]";

export function NavLinks({ itens }: { itens: ItemNav[] }) {
  const atual = usePathname();
  return (
    <nav
      aria-label="Principal"
      className="vidro pointer-events-auto order-3 flex w-full gap-0.5 overflow-x-auto rounded-full p-1.5 md:order-none md:w-auto md:flex-wrap md:justify-center md:overflow-visible"
    >
      {itens.map(({ rotulo, href, tambem = [] }) => {
        if (!href)
          // Telas ainda sem rota: aparecem como no mockup, sem link.
          return (
            <span
              key={rotulo}
              aria-disabled="true"
              title="Em breve"
              className={`${base} cursor-default opacity-60`}
            >
              {rotulo}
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
                ? `acao-elevada ${base} bg-white font-semibold text-tinta shadow-[0_2px_8px_rgba(30,45,70,.12)]`
                : `acao-elevada ${base} hover:bg-white/60`
            }
          >
            {rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
