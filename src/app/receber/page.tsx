import Link from "next/link";
import { Suspense } from "react";
import { CheckinVoluntario } from "./checkin";
import { ReceberEntrega } from "./leitor";
import { Pagina, botaoCls, cartaoCls } from "@/components/ui";
import { getPerfil } from "@/lib/perfil";
import { createClient } from "@/lib/supabase/server";

async function Conteudo() {
  const { user, papel } = await getPerfil();
  if (!user)
    return (
      <div className={`${cartaoCls} flex flex-col gap-3 p-5`}>
        <p className="text-sm text-texto">
          Entre na conta de coordenador para confirmar entregas.
        </p>
        <Link href="/login" className={botaoCls}>
          Entrar
        </Link>
      </div>
    );

  const supabase = await createClient();
  const { count } = await supabase
    .from("coordenadores_local")
    .select("local_id", { count: "exact", head: true })
    .eq("user_id", user.id);
  if (papel !== "defesa_civil" && !count)
    return (
      <div className={`${cartaoCls} p-5 text-sm text-texto`}>
        Só quem coordena um local confirma entregas. Se você leva uma doação,
        mostre o QR de{" "}
        <Link href="/reservas" className="font-semibold text-azul">
          Minhas reservas
        </Link>{" "}
        ao coordenador.
      </div>
    );

  return (
    <>
      <div className={`${cartaoCls} p-5`}>
        <ReceberEntrega />
      </div>
      <div className={`${cartaoCls} p-5`}>
        <CheckinVoluntario />
      </div>
    </>
  );
}

export default function ReceberPage() {
  return (
    <Pagina
      titulo="Receber doação"
      subtitulo="Escaneie o QR de quem chegou ou digite o código. A meta do pedido avança na hora."
    >
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-[16px] bg-white" />
        }
      >
        <Conteudo />
      </Suspense>
    </Pagina>
  );
}
