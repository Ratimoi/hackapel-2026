"use client";

import { inicialMaiuscula } from "@/lib/formato";
import Link from "next/link";
import { useState } from "react";
import { botaoCls, botaoSecCls, cartaoCls } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

type Ponto = {
  r_local: string;
  r_nome: string;
  r_endereco: string;
  r_lat: number;
  r_lng: number;
  r_distancia_km: number;
};

type Estado =
  | { fase: "inicio" }
  | { fase: "buscando" }
  | { fase: "erro"; mensagem: string }
  | { fase: "pronto"; pontos: Ponto[] };

/** "350 m" / "1,2 km" */
function distancia(km: number) {
  return km < 1
    ? `${Math.max(50, Math.round((km * 1000) / 50) * 50)} m`
    : `${km.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`;
}

const rota = (p: Ponto) =>
  `https://www.google.com/maps/dir/?api=1&destination=${p.r_lat},${p.r_lng}`;

/**
 * DEC-14: a localização só entra na conta da distância (ponto_coleta_mais_proximo
 * não grava nada) e nunca é pedida em texto. Só pontos de coleta, que têm
 * endereço público.
 */
export function PontoMaisProximo() {
  const [estado, setEstado] = useState<Estado>({ fase: "inicio" });

  function buscar() {
    if (!("geolocation" in navigator)) {
      setEstado({
        fase: "erro",
        mensagem:
          "Este navegador não informa a localização. Veja os pontos de coleta no mapa.",
      });
      return;
    }
    setEstado({ fase: "buscando" });
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const { data, error } = await createClient().rpc(
          "ponto_coleta_mais_proximo",
          { p_lat: p.coords.latitude, p_lng: p.coords.longitude },
        );
        if (error)
          setEstado({
            fase: "erro",
            mensagem:
              "Não conseguimos buscar os pontos de coleta agora. Tente de novo em instantes.",
          });
        else setEstado({ fase: "pronto", pontos: data ?? [] });
      },
      (erro) =>
        setEstado({
          fase: "erro",
          mensagem:
            erro.code === erro.PERMISSION_DENIED
              ? "Sem a sua localização não dá para achar o ponto mais perto. Ela não é guardada: só serve para calcular a distância. Permita a localização no navegador ou veja os pontos de coleta no mapa."
              : "Não foi possível obter sua localização. Tente de novo ou veja os pontos de coleta no mapa.",
        }),
      { timeout: 15_000, maximumAge: 300_000 },
    );
  }

  if (estado.fase === "pronto") {
    const [maisPerto, ...outros] = estado.pontos;
    if (!maisPerto)
      return (
        <p className={`${cartaoCls} p-4 text-[15px] font-semibold text-tinta`}>
          No momento não há ponto de coleta ativo perto de você. Ligue para a
          Defesa Civil: 199.
        </p>
      );
    return (
      <div className="flex flex-col gap-3">
        <section className={`${cartaoCls} flex flex-col gap-3 p-4`}>
          <p className="text-[15px] text-tinta">
            Você pode retirar o que precisa no ponto de coleta mais próximo:{" "}
            <b>
              {inicialMaiuscula(maisPerto.r_nome)} · {maisPerto.r_endereco} · a{" "}
              {distancia(maisPerto.r_distancia_km)}
            </b>
            .
          </p>
          <a
            href={rota(maisPerto)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${botaoCls} w-full`}
          >
            Como chegar
          </a>
          <Link
            href={`/locais/${maisPerto.r_local}`}
            className={`${botaoSecCls} w-full`}
          >
            Ver o ponto de coleta
          </Link>
        </section>
        {outros.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="text-[15px] font-bold text-tinta">
              Outros pontos perto
            </h2>
            {outros.map((o) => (
              <Link
                key={o.r_local}
                href={`/locais/${o.r_local}`}
                className={`${cartaoCls} flex min-h-11 flex-col gap-0.5 px-4 py-3`}
              >
                <span className="font-semibold text-tinta">
                  {inicialMaiuscula(o.r_nome)}
                </span>
                <span className="text-sm text-mudo">
                  {o.r_endereco} · a {distancia(o.r_distancia_km)}
                </span>
              </Link>
            ))}
          </section>
        )}
      </div>
    );
  }

  return (
    <section className={`${cartaoCls} flex flex-col gap-3 p-4`}>
      <p className="text-[15px] text-tinta">
        Use sua localização para achar o ponto de coleta mais perto. Ela não é
        guardada: só serve para calcular a distância.
      </p>
      <button
        type="button"
        onClick={buscar}
        disabled={estado.fase === "buscando"}
        className={`${botaoCls} w-full`}
      >
        {estado.fase === "buscando"
          ? "Buscando…"
          : "Achar o ponto de coleta mais próximo"}
      </button>
      {estado.fase === "erro" && (
        <>
          <p role="status" className="text-sm text-mudo">
            {estado.mensagem}
          </p>
          <Link href="/" className={`${botaoSecCls} w-full`}>
            Ver o mapa
          </Link>
        </>
      )}
    </section>
  );
}
