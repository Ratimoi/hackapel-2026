import type { NextRequest } from "next/server";

/**
 * Endereço público do site para montar redirecionamentos. Atrás de proxy
 * (Render) `request.nextUrl.origin` traz o host interno (localhost:10000),
 * então preferimos os cabeçalhos encaminhados.
 */
export function origemPublica(request: NextRequest): string {
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return request.nextUrl.origin;
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0].trim() ??
    request.nextUrl.protocol.replace(":", "");
  return `${proto}://${host.split(",")[0].trim()}`;
}
