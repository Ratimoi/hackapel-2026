"use client";

import { useActionState, useState, useTransition } from "react";
import { criarLocal } from "@/app/locais/actions";
import { Aviso, Campo, botaoCls, botaoSecCls, inputCls } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import type { FormState } from "@/lib/form";

export function FormLocal() {
  const [state, action, pending] = useActionState(
    async (prev: FormState, formData: FormData) => {
      // A foto sobe direto do navegador para o Storage (a RLS do bucket limita à própria pasta);
      // passar o arquivo pela server action estouraria o limite de 1 MB do corpo.
      const arquivo = formData.get("foto") as File;
      if (!arquivo || arquivo.size === 0)
        return { error: "A foto do local é obrigatória." };
      if (arquivo.size > 5 * 1024 * 1024)
        return { error: "A foto passa de 5 MB." };

      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return { error: "Entre na sua conta." };

      const ext =
        arquivo.type === "image/png"
          ? "png"
          : arquivo.type === "image/webp"
            ? "webp"
            : "jpg";
      const caminho = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage
        .from("locais-fotos")
        .upload(caminho, arquivo, { contentType: arquivo.type });
      if (error) return { error: "Não foi possível enviar a foto." };

      formData.delete("foto");
      formData.set("foto_path", caminho);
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
    <form action={action} className="flex flex-col gap-3">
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
      <button type="button" onClick={usarLocalizacao} className={botaoSecCls}>
        Usar minha localização
      </button>
      {geoMsg && <p className="text-sm text-mudo">{geoMsg}</p>}
      <Campo rotulo="Foto do local (obrigatória)">
        <input
          name="foto"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          required
          className={inputCls}
        />
      </Campo>
      <Aviso erro={state.error} />
      <button disabled={pending} className={botaoCls}>
        {pending ? "Criando…" : "Criar local"}
      </button>
    </form>
  );
}
