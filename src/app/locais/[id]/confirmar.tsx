"use client";

import { useActionState, useState } from "react";
import { confirmarComunidade } from "../actions";
import { Aviso, botaoCls, botaoSecCls } from "@/components/ui";
import type { FormState } from "@/lib/form";
import { CampoFoto, enviarFoto } from "@/components/foto";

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
      // Foto da confirmação vai para o bucket privado (DEC-12), na pasta de
      // quem confirma, como a RPC exige.
      const envio = await enviarFoto(formData, "fotos-privadas");
      if ("error" in envio) return { error: envio.error };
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
      className="flex flex-col gap-3 rounded-[16px] bg-white p-4 shadow-[0_2px_10px_rgba(30,45,70,.07)]"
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

      <CampoFoto rotulo="Foto do local, tirada agora (obrigatória)" />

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
