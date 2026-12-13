import Link from "next/link";
import { Suspense } from "react";
import { FormLocal } from "./form";
import { Pagina, botaoCls, cartaoCls } from "@/components/ui";
import { getPerfil, podeCriarLocal } from "@/lib/perfil";

async function Conteudo() {
  const { user, papel } = await getPerfil();
  if (!podeCriarLocal(papel))
    return (
      <div
        className={`${cartaoCls} flex max-w-xl flex-col gap-4 p-5 sm:items-start sm:p-6`}
      >
        <p className="text-sm text-texto">
          Só informantes verificados registram locais. A Defesa Civil confere
          nome, CPF e telefone antes de liberar.
        </p>
        <Link
          href={user ? "/informante/cadastro" : "/login"}
          className={`${botaoCls} w-full sm:w-auto`}
        >
          {user ? "Fazer meu cadastro" : "Entrar"}
        </Link>
      </div>
    );
  return (
    <div className={`${cartaoCls} p-4 sm:p-6 lg:p-8`}>
      <FormLocal />
    </div>
  );
}

export default function NovoLocalPage() {
  return (
    <Pagina
      largura="max-w-5xl"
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
