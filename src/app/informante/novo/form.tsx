"use client";

import { useActionState, useState, useTransition } from "react";
import { criarLocal } from "@/app/locais/actions";
import { Aviso, Campo, botaoCls, botaoSecCls, inputCls } from "@/components/ui";
import { CampoFoto, enviarFoto } from "@/components/foto";
import type { FormState } from "@/lib/form";

export function FormLocal() {
  const [state, action, pending] = useActionState(
    async (prev: FormState, formData: FormData) => {
      // DEC-12: alojamento vai para o bucket privado; os demais, público.
      const envio = await enviarFoto(
        formData,
        formData.get("tipo") === "alojamento"
          ? "fotos-privadas"
          : "locais-fotos",
      );
      if ("error" in envio) return { error: envio.error };
      // DEC-14: o banco tira o bairro do texto do endereço ("..., Bairro X")
      // para mostrar no lugar do endereço de alojamento e área em recuperação.
      const bairro = String(formData.get("bairro") ?? "").trim();
      formData.delete("bairro");
      if (bairro) {
        const endereco = String(formData.get("endereco") ?? "").trim();
        formData.set(
          "endereco",
          endereco ? `${endereco}, Bairro ${bairro}` : `Bairro ${bairro}`,
        );
      }
      return criarLocal(prev, formData);
    },
    {},
  );
  const [coords, setCoords] = useState<{ lat: string; lng: string }>({
    lat: "",
    lng: "",
  });
  const [geoMsg, setGeoMsg] = useState("");
  const [tipo, setTipo] = useState("ponto_coleta");
  const enderecoProtegido = tipo !== "ponto_coleta";
  const [, startTransition] = useTransition();

  function usarLocalizacao() {
    setGeoMsg("Buscando localização…");
    navigator.geolocation.getCurrentPosition(
      (p) =>
        startTransition(() => {
          setCoords({
            lat: String(p.coords.latitude),
            lng: String(p.coords.longitude),
          });
          setGeoMsg("Localização capturada.");
        }),
      () =>
        setGeoMsg("Não foi possível obter a localização. Informe o endereço."),
    );
  }

  return (
    <form
      action={action}
      className="grid min-w-0 gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-x-8"
    >
      <div className="grid min-w-0 content-start gap-4">
        <Campo rotulo="Tipo de local">
          <select
            name="tipo"
            required
            className={inputCls}
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
          >
            <option value="ponto_coleta">Ponto de coleta</option>
            <option value="area_recuperacao">Área em recuperação</option>
            <option value="alojamento">Alojamento (casos extremos)</option>
          </select>
        </Campo>
        <Campo rotulo="Nome do local">
          <input
            name="nome"
            required
            minLength={3}
            maxLength={120}
            className={inputCls}
          />
        </Campo>
        <Campo rotulo="Endereço">
          <input name="endereco" maxLength={200} className={inputCls} />
        </Campo>
        {enderecoProtegido && (
          <>
            <Campo rotulo="Bairro">
              <input
                name="bairro"
                required={tipo === "alojamento"}
                minLength={2}
                maxLength={30}
                placeholder="Ex.: Fragata"
                className={inputCls}
              />
            </Campo>
            <p className="-mt-1 text-xs text-mudo">
              {tipo === "alojamento"
                ? "Para proteger quem está abrigado, o público vê só o bairro. O endereço completo fica com a Defesa Civil e quem coordena o local."
                : "Para proteger os moradores, o público vê só a rua e o bairro, sem o número."}
            </p>
          </>
        )}
        <input type="hidden" name="lat" value={coords.lat} />
        <input type="hidden" name="lng" value={coords.lng} />
        <button
          type="button"
          onClick={usarLocalizacao}
          className={`${botaoSecCls} sm:justify-self-start`}
        >
          Usar minha localização
        </button>
        {geoMsg && (
          <p role="status" className="text-sm text-mudo">
            {geoMsg}
          </p>
        )}
      </div>
      <div className="min-w-0 space-y-3 border-t border-linha pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-8 [&_input[type=file]]:w-full [&_input[type=file]]:py-2.5">
        <CampoFoto rotulo="Foto do local (obrigatória)" />
        {tipo === "alojamento" && (
          <p className="-mt-1 text-xs text-mudo">
            A foto de alojamento não é pública: só a Defesa Civil e quem
            coordena o local veem.
          </p>
        )}
      </div>
      <div className="flex flex-col gap-3 border-t border-linha pt-5 md:col-span-2">
        <Aviso erro={state.error} />
        <button
          disabled={pending}
          className={`${botaoCls} sm:min-w-36 sm:self-end`}
        >
          {pending ? "Criando…" : "Criar local"}
        </button>
      </div>
    </form>
  );
}
