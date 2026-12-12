import Link from "next/link";
import { logout } from "@/app/login/actions";
import { getPerfil, podeCriarLocal } from "@/lib/perfil";

export async function Nav() {
  const { user, papel } = await getPerfil();
  const link = "px-2 py-3 text-sm underline-offset-4 hover:underline";
  return (
    <nav className="flex flex-wrap items-center border-b border-zinc-200 px-2">
      <Link href="/" className="px-2 py-3 font-semibold">
        Pelotas Resiliente
      </Link>
      <Link href="/locais" className={link}>
        Onde ajudar
      </Link>
      {user && (
        <Link href="/reservas" className={link}>
          Minhas reservas
        </Link>
      )}
      {podeCriarLocal(papel) && (
        <Link href="/informante/novo" className={link}>
          Novo local
        </Link>
      )}
      {papel === "defesa_civil" && (
        <Link href="/defesa" className={link}>
          Defesa Civil
        </Link>
      )}
      <span className="ml-auto" />
      {user ? (
        <form action={logout}>
          <button className={link}>Sair</button>
        </form>
      ) : (
        <Link href="/login" className={link}>
          Entrar
        </Link>
      )}
    </nav>
  );
}
