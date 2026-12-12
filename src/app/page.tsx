import { Suspense } from "react";
import { Assistente } from "@/components/assistente";
import { TelaMapa } from "@/components/tela-mapa";

export default function Home() {
  return (
    <>
      <Suspense
        fallback={
          <div className="-mt-[var(--nav-h)] h-dvh animate-pulse bg-[#efebe3]" />
        }
      >
        <TelaMapa />
      </Suspense>
      <Assistente />
    </>
  );
}
