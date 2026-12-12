import { AcessoNegado, panoramaDefesaCivil } from "@/lib/ia";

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

  return (
    <section className="flex flex-col gap-3 rounded border border-zinc-300 p-4">
      <header className="flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">Panorama das zonas afetadas</h2>
        <span className="text-xs text-zinc-600">
          {origem === "ia"
            ? "Resumo por IA (apoio à decisão)"
            : "Resumo automático por regras"}
        </span>
      </header>

      <p className="whitespace-pre-line text-sm">{explicacao}</p>

      {saida.zonas.length > 0 && (
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-zinc-600">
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
            {saida.zonas.map((z) => (
              <tr key={z.nome} className="border-t border-zinc-200">
                <td className="py-1">
                  {z.nome}
                  {z.simulado && (
                    <span className="ml-1 text-xs text-zinc-600">
                      (simulado)
                    </span>
                  )}
                </td>
                <td>{z.locais}</td>
                <td>{z.pedidosAbertos}</td>
                <td>{z.percentualAtendido}%</td>
                <td>{z.vencendo24h}</td>
                <td>{z.pedidosMedicamento}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {saida.sinais.length > 0 && (
        <div>
          <h3 className="text-sm font-medium">Para revisar</h3>
          <ul className="list-disc pl-5 text-sm">
            {saida.sinais.map((s) => (
              <li key={s.ids.join("-")}>{s.explicacao}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
