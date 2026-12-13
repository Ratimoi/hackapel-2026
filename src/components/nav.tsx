import Link from "next/link";
import { connection } from "next/server";
import { logout } from "@/app/login/actions";
import { getPerfil, podeCriarLocal } from "@/lib/perfil";
import { InformacoesGerais } from "./informacoes-gerais";
import { type ItemNav, NavLinks } from "./nav-links";

function iniciais(email: string | undefined) {
  return (email ?? "?").slice(0, 2).toUpperCase();
}

export async function Nav() {
  // Com sessão, o Supabase lê Date.now() ao checar a validade do token. Com o
  // prefetch parcial os cookies já estão disponíveis no prefetch, então o Next
  // exige `connection()` antes ("unstable value Date.now() while prerendering").
  await connection();
  const { user, papel } = await getPerfil();

  const itens: ItemNav[] = [
    {
      rotulo: "Doar itens",
      icone: "caixa",
      href: "/",
      tambem: ["/locais"],
    },
    { rotulo: "Doar tempo", icone: "relogio", href: "/tarefas" },
    { rotulo: "Receber", icone: "receber", href: "/receber" },
    { rotulo: "Transparência", icone: "grafico", href: "/transparencia" },
  ];
  if (user)
    itens.push({
      rotulo: "Minhas reservas",
      icone: "reserva",
      href: "/reservas",
    });
  if (papel === "defesa_civil")
    itens.push({ rotulo: "Defesa Civil", icone: "escudo", href: "/defesa" });

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-[1100] flex flex-wrap items-center justify-between gap-x-2 gap-y-3 px-4 py-4 sm:gap-3 sm:px-5">
      <Link
        href="/"
        aria-label="AjudaAI"
        className="pointer-events-auto inline-flex items-center"
      >
        <span aria-hidden="true" className="marca-ajudaai w-28 sm:w-36" />
      </Link>

      <NavLinks itens={itens} />

      <div className="vidro pointer-events-auto flex shrink-0 items-center gap-1.5 rounded-full p-1.5 sm:gap-2">
        <InformacoesGerais />
        {podeCriarLocal(papel) && (
          <Link
            href="/informante/novo"
            aria-label="Novo local"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-azul"
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </Link>
        )}
        {user ? (
          <>
            <Link
              href="/conta"
              aria-label="Minha conta"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-tinta text-[13px] font-semibold text-white"
            >
              {iniciais(user.email)}
            </Link>
            <form action={logout}>
              <button className="min-h-9 rounded-full px-2.5 text-[13px] font-medium text-[#555b62] hover:bg-white/60 sm:px-3">
                Sair
              </button>
            </form>
          </>
        ) : (
          <Link
            href="/login"
            className="rounded-full bg-azul px-4 py-2 text-[13.5px] font-semibold text-white"
          >
            Entrar
          </Link>
        )}
      </div>
    </header>
  );
}
