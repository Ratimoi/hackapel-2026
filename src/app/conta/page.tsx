import { Suspense } from "react";
import { redirect } from "next/navigation";
import { logout } from "@/app/login/actions";
import { createClient } from "@/lib/supabase/server";

async function Perfil() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <>
      <p className="text-sm">
        Logado como <strong>{user.email}</strong>
      </p>
      <form action={logout}>
        <button className="rounded border border-zinc-300 px-3 py-2">
          Sair
        </button>
      </form>
    </>
  );
}

export default function ContaPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">Minha conta</h1>
      <Suspense fallback={<p className="text-sm">Carregando…</p>}>
        <Perfil />
      </Suspense>
    </main>
  );
}
