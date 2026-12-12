import { Suspense } from "react";
import { TelaMapa } from "@/components/tela-mapa";
import { lerOrigem } from "@/lib/ordenar";

async function Conteudo({
  searchParams,
}: {
  searchParams: PageProps<"/locais">["searchParams"];
}) {
  const { lat, lng } = await searchParams;
  return <TelaMapa origem={lerOrigem(lat, lng)} />;
}

export default function LocaisPage({ searchParams }: PageProps<"/locais">) {
  return (
    <Suspense
      fallback={
        <div className="-mt-[var(--nav-h)] h-dvh animate-pulse bg-[#efebe3]" />
      }
    >
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}
