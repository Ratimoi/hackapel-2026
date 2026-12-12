"use client";

import { useActionState, useState, useTransition } from "react";
import { criarLocal, type FormState } from "@/app/locais/actions";
import { Campo, botaoCls, botaoSecCls, inputCls } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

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
      return criarLocal(prev, formData);
    },
    {},
  );
  const [coords, setCoords] = useState<{ lat: string; lng: string }>({
    lat: "",
    lng: "",
  });
  const [geoMsg, setGeoMsg] = useState("");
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
          defaultValue="ponto_coleta"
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
        <input name="endereco" maxLength={240} className={inputCls} />
      </Campo>
      <input type="hidden" name="lat" value={coords.lat} />
      <input type="hidden" name="lng" value={coords.lng} />
      <button type="button" onClick={usarLocalizacao} className={botaoSecCls}>
        Usar minha localização
      </button>
      {geoMsg && <p className="text-sm text-zinc-600">{geoMsg}</p>}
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
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button disabled={pending} className={botaoCls}>
        Criar local
      </button>
    </form>
  );
}
