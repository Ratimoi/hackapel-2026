import Link from "next/link";
import { Suspense } from "react";
import { FormLocal } from "./form";
import { Pagina, botaoCls, cartaoCls } from "@/components/ui";
import { getPerfil, podeCriarLocal } from "@/lib/perfil";

async function Conteudo() {
  const { user, papel } = await getPerfil();
  if (!podeCriarLocal(papel))
    return (
      <div className={`${cartaoCls} flex flex-col gap-3 p-5`}>
        <p className="text-sm text-texto">
          Só informantes verificados registram locais. A Defesa Civil confere
          nome, CPF e telefone antes de liberar.
        </p>
        <Link
          href={user ? "/informante/cadastro" : "/login"}
          className={botaoCls}
        >
          {user ? "Fazer meu cadastro" : "Entrar"}
        </Link>
      </div>
    );
  return (
    <div className={`${cartaoCls} p-5`}>
      <FormLocal />
    </div>
  );
}

export default function NovoLocalPage() {
  return (
    <Pagina
      titulo="Registrar um local de ajuda"
      subtitulo="Com a foto do que acontece no local. Depois você abre os pedidos."
    >
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-[22px] bg-white" />
        }
      >
        <Conteudo />
      </Suspense>
    </Pagina>
  );
}
