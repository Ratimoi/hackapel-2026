import { describe, expect, it } from "vitest";
import type { NextRequest } from "next/server";
import { origemPublica } from "./origem";

function req(url: string, headers: Record<string, string> = {}) {
  return {
    nextUrl: new URL(url),
    headers: new Headers(headers),
  } as unknown as NextRequest;
}

describe("origemPublica", () => {
  it("usa o host encaminhado atrás do proxy", () => {
    const r = req("https://localhost:10000/auth/confirm", {
      "x-forwarded-host": "hackapel-2026.onrender.com",
      "x-forwarded-proto": "https",
    });
    expect(origemPublica(r)).toBe("https://hackapel-2026.onrender.com");
  });

  it("sem proxy, usa o host da requisição", () => {
    const r = req("http://localhost:3000/auth/confirm", {
      host: "localhost:3000",
    });
    expect(origemPublica(r)).toBe("http://localhost:3000");
  });

  it("sem cabeçalhos, volta para a origem da URL", () => {
    expect(origemPublica(req("http://localhost:3000/x"))).toBe(
      "http://localhost:3000",
    );
  });
});
