import { Suspense } from "react";
import { TelaFalta } from "@/components/tela-falta";
import { lerOrigem } from "@/lib/ordenar";

async function Conteudo({
  searchParams,
}: {
  searchParams: PageProps<"/locais/o-que-falta">["searchParams"];
}) {
  const { lat, lng } = await searchParams;
  return <TelaFalta origem={lerOrigem(lat, lng)} />;
}

export default function OQueFaltaPage({
  searchParams,
}: PageProps<"/locais/o-que-falta">) {
  return (
    <Suspense
      fallback={
        <div className="mx-5 h-96 animate-pulse rounded-[16px] bg-white/60" />
      }
    >
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}
