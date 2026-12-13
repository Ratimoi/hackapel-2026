export type FotoProxima = {
  url: string;
  pagina: string;
  autor: string;
  licenca: string;
};

type Arquivo = {
  index: number;
  imageinfo?: {
    thumburl?: string;
    descriptionurl: string;
    mime: string;
    extmetadata?: Record<string, { value: string }>;
  }[];
};

export async function buscarFotoProxima(
  lat: number,
  lng: number,
  signal: AbortSignal,
): Promise<FotoProxima | null> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    origin: "*",
    generator: "geosearch",
    ggsnamespace: "6",
    ggscoord: `${lat}|${lng}`,
    ggsradius: "500",
    ggslimit: "5",
    prop: "imageinfo",
    iiprop: "url|mime|extmetadata",
    iiextmetadatafilter: "Artist|LicenseShortName",
    iiurlwidth: "250",
    maxage: "86400",
  });
  const resposta = await fetch(
    `https://commons.wikimedia.org/w/api.php?${params}`,
    { signal },
  );
  if (!resposta.ok) throw new Error(`Wikimedia Commons: ${resposta.status}`);
  const dados = await resposta.json();
  if (dados.error)
    throw new Error("Consulta ao Wikimedia Commons indisponível.");
  const paginas: Arquivo[] = dados.query?.pages ?? [];
  for (const pagina of paginas.sort((a, b) => a.index - b.index)) {
    const info = pagina.imageinfo?.[0];
    const artista = info?.extmetadata?.Artist?.value;
    const licenca = info?.extmetadata?.LicenseShortName?.value;
    if (!info?.thumburl || info.mime !== "image/jpeg" || !artista || !licenca)
      continue;
    // O Commons fornece o crédito em HTML. Exibimos apenas o texto.
    const autor = new DOMParser().parseFromString(
      artista.replace(/<[^>]*>/g, ""),
      "text/html",
    ).body.textContent;
    return { url: info.thumburl, pagina: info.descriptionurl, autor, licenca };
  }
  return null;
}
