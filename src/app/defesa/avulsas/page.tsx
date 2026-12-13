import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoteAvulsas, NovaAvulsa } from "./formularios";
import { Pagina } from "@/components/ui";
import { getPerfil } from "@/lib/perfil";
import { createClient } from "@/lib/supabase/server";

async function Conteudo() {
  const { papel } = await getPerfil();
  if (papel !== "defesa_civil") redirect("/");
  const supabase = await createClient();

  const [{ data: pedidos }, { data: avulsas }] = await Promise.all([
    supabase
      .from("necessidades")
      .select("id, item, local:locais(nome)")
      .eq("status", "ativa")
      .eq("categoria", "geral")
      .order("criado_em", { ascending: false }),
    supabase
      .from("entregas_avulsas")
      .select(
        "id, quantidade, necessidade:necessidades(item, local:locais(nome))",
      )
      .eq("status", "nao_confirmada")
      .order("criado_em"),
  ]);

  return (
    <>
      <NovaAvulsa
        pedidos={(pedidos ?? []).map((n) => ({
          id: n.id,
          rotulo: `${n.item} · ${n.local?.nome ?? "—"}`,
        }))}
      />
      <LoteAvulsas
        pendentes={(avulsas ?? []).map((a) => ({
          id: a.id,
          quantidade: a.quantidade,
          rotulo: `${a.necessidade?.item ?? "pedido"} · ${a.necessidade?.local?.nome ?? "—"}`,
        }))}
      />
    </>
  );
}

export default function AvulsasPage() {
  return (
    <Pagina
      titulo="Entradas avulsas"
      subtitulo="Doações recebidas sem reserva. Só contam como entregues depois de confirmadas em lote."
      voltar={{ href: "/defesa", rotulo: "Defesa Civil" }}
    >
      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-[16px] bg-white" />
        }
      >
        <Conteudo />
      </Suspense>
    </Pagina>
  );
}
