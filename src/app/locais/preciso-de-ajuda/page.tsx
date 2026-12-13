import { Pagina } from "@/components/ui";
import { PontoMaisProximo } from "./ponto-mais-proximo";

// DEC-14 / RF-18: quem foi atingido retira no ponto de coleta mais próximo,
// sem informar onde mora. Rota pública (fica sob /locais).
export default function PrecisoDeAjudaPage() {
  return (
    <Pagina
      titulo="Preciso de ajuda"
      subtitulo="Para proteger quem foi atingido, não pedimos nem mostramos endereços de pessoas afetadas."
      voltar={{ href: "/", rotulo: "Voltar ao mapa" }}
    >
      <PontoMaisProximo />
      <p className="rounded-2xl bg-vermelho-claro px-4 py-3 text-sm font-medium text-vermelho-escuro">
        Em risco agora (ilhado, ferido, em perigo)? Ligue para os Bombeiros 193
        ou a Defesa Civil 199.
      </p>
    </Pagina>
  );
}
