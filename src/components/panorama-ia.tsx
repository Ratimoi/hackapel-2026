import { inicialMaiuscula } from "@/lib/formato";
import {
  AcessoNegado,
  panoramaDefesaCivil,
  resumoCurto,
  textoPorRegras,
} from "@/lib/ia";
import { Pilula, cartaoCls } from "@/components/ui";

/** "Região de Escola X (simulado)" → "Escola X": a pílula já diz que é simulado. */
function nomeZona(nome: string) {
  return nome.replace(/^Região de /, "").replace(/\s*\(simulado\)/g, "");
}

/** O resumo repete "(simulado) [simulado]" quando o nome já traz "(simulado)". */
function limparResumo(texto: string) {
  return texto
    .replace(/\s*\(simulado\)\s*\[simulado\]/g, " (simulado)")
    .replace(/(\(simulado\))\s*\(simulado\)/g, "$1")
    .replace(/Região de /g, "");
}

/**
 * Panorama das zonas afetadas para o painel da Defesa Civil (RF-15).
 * Componente de servidor: usar dentro de <Suspense> em /defesa.
 */
export async function PanoramaIA() {
  let resultado;
  try {
    resultado = await panoramaDefesaCivil();
  } catch (erro) {
    if (erro instanceof AcessoNegado) return null;
    return (
      <p className="text-sm text-red-700">
        Não foi possível montar o panorama agora.
      </p>
    );
  }
  const { saida, explicacao, origem } = resultado;
  // Topo: até 3 frases (IA ou regras). Todos os números ficam na tabela e no texto completo.
  const resumo = origem === "ia" ? explicacao : resumoCurto(saida);

  return (
    <section className={`${cartaoCls} flex flex-col gap-3 p-4`}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-lg font-bold text-tinta">
          Panorama das zonas afetadas
        </h2>
        <span className="text-xs text-mudo">
          {origem === "ia"
            ? "Resumo por IA (apoio à decisão)"
            : "Resumo automático por regras"}
        </span>
      </header>

      <p className="text-[15px] leading-relaxed text-tinta">
        {limparResumo(resumo)}
      </p>

      {saida.zonas.length > 0 && (
        <div className="-mx-1 overflow-x-auto px-1">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-xs text-mudo">
              <tr>
                <th className="py-1">Zona</th>
                <th>Locais</th>
                <th>Pedidos abertos</th>
                <th>Atendido</th>
                <th>Vencem em 24 h</th>
                <th>Medicamentos</th>
              </tr>
            </thead>
            <tbody>
              {saida.zonas.map((z, i) => (
                <tr key={i} className="border-t border-linha align-top">
                  <td className="py-1.5 pr-2">
                    {z.criticos.length ? (
                      <details>
                        <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-1.5 font-medium">
                          {inicialMaiuscula(nomeZona(z.nome))}
                          {z.simulado && (
                            <Pilula tom="laranja">Simulado</Pilula>
                          )}
                        </summary>
                        <p className="mt-1 text-xs text-mudo">Mais urgente:</p>
                        <ul className="mb-1 list-disc pl-4 text-xs text-texto">
                          {z.criticos.map((c) => (
                            <li key={`${c.item}-${c.local}`}>
                              {inicialMaiuscula(c.item)}: faltam {c.falta} ·{" "}
                              {nomeZona(c.local)}
                            </li>
                          ))}
                        </ul>
                      </details>
                    ) : (
                      <span className="flex min-h-11 flex-wrap items-center gap-1.5">
                        {inicialMaiuscula(nomeZona(z.nome))}
                        {z.simulado && <Pilula tom="laranja">Simulado</Pilula>}
                      </span>
                    )}
                  </td>
                  <td className="py-3">{z.locais}</td>
                  <td className="py-3">{z.pedidosAbertos}</td>
                  <td className="py-3">{z.percentualAtendido}%</td>
                  <td className="py-3">{z.vencendo24h}</td>
                  <td className="py-3">{z.pedidosMedicamento}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {saida.zonas.some((z) => z.criticos.length) && (
        <p className="-mt-1 text-xs text-mudo">
          Toque no nome da zona para ver os itens mais urgentes.
        </p>
      )}

      <details>
        <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-azul">
          Ver texto completo por zona
        </summary>
        <p className="text-sm whitespace-pre-line text-texto">
          {limparResumo(textoPorRegras(saida))}
        </p>
      </details>

      {saida.sinais.length > 0 && (
        <div>
          <h3 className="text-sm font-medium">Para revisar</h3>
          <ul className="list-disc pl-5 text-sm">
            {saida.sinais.map((s) => (
              <li key={s.ids.join("-")}>{limparResumo(s.explicacao)}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
