import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Simulador } from "./simulador";
import { Pagina } from "@/components/ui";
import { getPerfil } from "@/lib/perfil";

async function Conteudo() {
  const { papel } = await getPerfil();
  if (papel !== "defesa_civil") redirect("/");
  return <Simulador />;
}

export default function LoraPage() {
  return (
    <Pagina
      titulo="Simulador LoRa"
      subtitulo="Envia as mesmas mensagens curtas dos rádios, como o gateway da Defesa Civil."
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
