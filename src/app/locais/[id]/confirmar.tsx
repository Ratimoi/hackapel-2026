"use client";

import { useActionState, useState } from "react";
import { confirmarComunidade } from "../actions";
import { Aviso, Campo, botaoCls, botaoSecCls, inputCls } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { createClient } from "@/lib/supabase/client";

type Posicao = { lat: number; lng: number; precisao: number };

/**
 * RF-11 / DEC-11: quem está no local (informante ou coordenador, não o autor)
 * confirma com a localização e uma foto tirada na hora. O banco confere tudo;
 * aqui só juntamos os dados e mostramos as mensagens dele.
 */
export function ConfirmarComunidade({
  local,
  selo,
}: {
  local: string;
  selo: string;
}) {
  const [aberto, setAberto] = useState(false);
  const [posicao, setPosicao] = useState<Posicao | null>(null);
  const [geoMsg, setGeoMsg] = useState("");
  const [state, action, pending] = useActionState(
    async (prev: FormState, formData: FormData): Promise<FormState> => {
      if (!posicao) return { error: "Use sua localização antes de confirmar." };
      // Mesmo caminho do cadastro de local: a foto sobe direto do navegador
      // (o corpo da server action tem limite de 1 MB). Vai para o bucket
      // privado, na pasta de quem confirma, como a RPC exige.
      const arquivo = formData.get("foto") as File;
      if (!arquivo || arquivo.size === 0)
        return { error: "A foto da confirmação é obrigatória." };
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
        .from("fotos-privadas")
        .upload(caminho, arquivo, { contentType: arquivo.type });
      if (error) return { error: "Não foi possível enviar a foto." };

      formData.delete("foto");
      formData.set("foto_path", caminho);
      formData.set("lat", String(posicao.lat));
      formData.set("lng", String(posicao.lng));
      return confirmarComunidade(prev, formData);
    },
    {},
  );

  // Depois de confirmar, a página volta com o selo novo: mantém só o aviso.
  if (selo !== "informado" && !state.message) return null;
  if (state.message) return <Aviso mensagem={state.message} />;

  function usarLocalizacao() {
    if (!("geolocation" in navigator)) {
      setGeoMsg(
        "Este navegador não informa a localização. Sem ela não dá para confirmar que você está no local.",
      );
      return;
    }
    setGeoMsg("Buscando sua localização…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPosicao({
          lat: p.coords.latitude,
          lng: p.coords.longitude,
          precisao: Math.round(p.coords.accuracy),
        });
        setGeoMsg("");
      },
      (erro) =>
        setGeoMsg(
          erro.code === erro.PERMISSION_DENIED
            ? "Precisamos da sua localização para saber que você está a até 300 m do local. Permita a localização nas configurações do navegador e tente de novo."
            : "Não foi possível obter sua localização. Vá para um lugar aberto e tente de novo.",
        ),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 },
    );
  }

  if (!aberto)
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        className={`${botaoSecCls} w-full`}
      >
        Estou aqui: confirmar este local
      </button>
    );

  return (
    <form
      action={action}
      className="flex flex-col gap-3 rounded-[22px] bg-white p-4 shadow-[0_2px_10px_rgba(30,45,70,.07)]"
    >
      <div>
        <h2 className="text-base font-bold">Confirmar pela comunidade</h2>
        <p className="mt-1 text-sm text-mudo">
          Se você está neste local agora, confirme que ele existe e precisa de
          ajuda. Precisamos da sua localização (até 300 m do local) e de uma
          foto tirada agora.
        </p>
      </div>
      <input type="hidden" name="local" value={local} />

      <button type="button" onClick={usarLocalizacao} className={botaoSecCls}>
        {posicao ? "Atualizar minha localização" : "Usar minha localização"}
      </button>
      {posicao && (
        <p role="status" className="text-sm text-verde">
          Localização capturada (precisão de {posicao.precisao} m).
        </p>
      )}
      {geoMsg && (
        <p role="status" className="text-sm text-mudo">
          {geoMsg}
        </p>
      )}

      <Campo rotulo="Foto do local, tirada agora (obrigatória)">
        <input
          name="foto"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          required
          className={inputCls}
        />
      </Campo>
      <p className="-mt-1 text-xs text-mudo">
        Fotografe o lugar e o que falta. Evite rostos e placas de carro.
      </p>

      <Aviso erro={state.error} />
      <button disabled={pending || !posicao} className={botaoCls}>
        {pending ? "Confirmando…" : "Confirmar local"}
      </button>
      <button
        type="button"
        onClick={() => setAberto(false)}
        className="min-h-11 text-sm font-semibold text-mudo"
      >
        Cancelar
      </button>
    </form>
  );
}
