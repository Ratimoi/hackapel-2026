import { Suspense } from "react";
import { FormLocal } from "./form";
import { getPerfil, podeCriarLocal } from "@/lib/perfil";

async function Conteudo() {
  const { papel } = await getPerfil();
  if (!podeCriarLocal(papel))
    return (
      <p className="rounded border border-zinc-300 p-4 text-sm">
        Seu perfil ainda não pode criar locais. A Defesa Civil libera o acesso
        de informantes verificados.
      </p>
    );
  return <FormLocal />;
}

export default function NovoLocalPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-2xl font-semibold">Registrar um local de ajuda</h1>
      <Suspense fallback={<p className="text-sm">Carregando…</p>}>
        <Conteudo />
      </Suspense>
    </main>
  );
}
