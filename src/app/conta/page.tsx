import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { logout } from "@/app/login/actions";
import {
  Pagina,
  Pilula,
  botaoCls,
  botaoSecCls,
  cartaoCls,
} from "@/components/ui";
import { getPerfil } from "@/lib/perfil";

const PAPEL = {
  cidadao: "Quem quer ajudar",
  informante: "Informante verificado",
  coordenador: "Coordenador",
  defesa_civil: "Defesa Civil",
} as const;

async function Perfil() {
  const { user, papel } = await getPerfil();
  if (!user) redirect("/login");

  return (
    <div className={`${cartaoCls} flex flex-col gap-3 p-5`}>
      <div>
        <p className="text-sm text-mudo">Conectado como</p>
        <p className="text-base font-semibold break-all text-tinta">
          {user.email}
        </p>
      </div>
      <div>
        <Pilula tom={papel === "defesa_civil" ? "verde" : "azul"}>
          {PAPEL[papel ?? "cidadao"]}
        </Pilula>
      </div>
      <Link href="/reservas" className={botaoCls}>
        Minhas reservas
      </Link>
      {papel === "cidadao" && (
        <Link href="/informante/cadastro" className={botaoSecCls}>
          Quero ser informante
        </Link>
      )}
      {papel && papel !== "cidadao" && papel !== "defesa_civil" && (
        <>
          <Link href="/informante/novo" className={botaoSecCls}>
            Registrar um local
          </Link>
          <Link href="/receber" className={botaoSecCls}>
            Receber doação
          </Link>
        </>
      )}
      <form action={logout}>
        <button className={`${botaoSecCls} w-full`}>Sair</button>
      </form>
    </div>
  );
}

export default function ContaPage() {
  return (
    <Pagina titulo="Minha conta" largura="max-w-md">
      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-[16px] bg-white" />
        }
      >
        <Perfil />
      </Suspense>
    </Pagina>
  );
}
