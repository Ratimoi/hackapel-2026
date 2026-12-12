import { Suspense } from "react";
import { TelaMapa } from "@/components/tela-mapa";

export default function LocaisPage() {
  return (
    <Suspense
      fallback={<div className="-mt-[76px] h-dvh animate-pulse bg-[#efebe3]" />}
    >
      <TelaMapa />
    </Suspense>
  );
}
