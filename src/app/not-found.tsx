import Link from "next/link";
import { Pagina, botaoCls } from "@/components/ui";

// Textos: docs/TEXTOS.md, seção 3 (Estados das telas).
export default function NaoEncontrada() {
  return (
    <Pagina
      titulo="Não encontramos esta página"
      subtitulo="O local pode ter sido fechado ou o link está incompleto."
    >
      <Link href="/" className={`${botaoCls} w-full`}>
        Voltar ao mapa
      </Link>
    </Pagina>
  );
}
