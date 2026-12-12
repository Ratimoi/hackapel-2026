import Link from "next/link";
import { logout } from "@/app/login/actions";
import { getPerfil, podeCriarLocal } from "@/lib/perfil";
import { type ItemNav, NavLinks } from "./nav-links";

function iniciais(email: string | undefined) {
  return (email ?? "?").slice(0, 2).toUpperCase();
}

export async function Nav() {
  const { user, papel } = await getPerfil();

  const itens: ItemNav[] = [
    {
      rotulo: "Doar itens",
      href: "/",
      tambem: ["/locais"],
    },
    { rotulo: "Doar tempo", href: "/tarefas" },
    { rotulo: "Receber", href: "/receber" },
    { rotulo: "Transparência", href: "/transparencia" },
  ];
  if (user) itens.push({ rotulo: "Minhas reservas", href: "/reservas" });
  if (papel === "defesa_civil")
    itens.push({ rotulo: "Defesa Civil", href: "/defesa" });

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-[1100] flex flex-wrap items-center justify-between gap-3 px-5 py-4">
      <Link
        href="/"
        className="pointer-events-auto flex items-center gap-2 text-[17px] font-bold"
      >
        <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24">
          <rect width="24" height="24" rx="7" fill="#0F6FDB" />
          <path
            d="M5 10c2-2 3 2 5 0s3 2 5 0 3-1 4 0M5 15c2-2 3 2 5 0s3 2 5 0 3-1 4 0"
            fill="none"
            stroke="#fff"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
        Pelotas Resiliente
      </Link>

      <NavLinks itens={itens} />

      <div className="vidro pointer-events-auto flex items-center gap-2 rounded-full p-1.5">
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
              <button className="rounded-full px-3 py-2 text-[13px] font-medium text-[#555b62] hover:bg-white/60">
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
