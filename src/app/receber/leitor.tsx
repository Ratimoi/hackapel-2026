"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { confirmarEntrega } from "@/app/locais/actions";
import { Aviso, Campo, botaoCls, botaoSecCls, inputCls } from "@/components/ui";
import type { FormState } from "@/lib/form";

// BarcodeDetector ainda não está nos tipos do TypeScript.
type Detector = {
  detect(img: HTMLVideoElement): Promise<{ rawValue: string }[]>;
};
type DetectorCtor = new (opts: { formats: string[] }) => Detector;

export function ReceberEntrega() {
  const [state, action, pending] = useActionState<FormState, FormData>(
    confirmarEntrega,
    {},
  );
  const [codigo, setCodigo] = useState("");
  const [camera, setCamera] = useState(false);
  const [erroCamera, setErroCamera] = useState("");
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!camera) return;
    const Ctor = (window as unknown as { BarcodeDetector?: DetectorCtor })
      .BarcodeDetector;
    if (!Ctor || !navigator.mediaDevices) {
      // Sem leitor no navegador: o código digitado continua funcionando.
      queueMicrotask(() => {
        setErroCamera(
          "Este navegador não lê QR. Digite o código de 6 dígitos.",
        );
        setCamera(false);
      });
      return;
    }
    let ativo = true;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;
    const detector = new Ctor({ formats: ["qr_code"] });
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((s) => {
        if (!ativo) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (video.current) {
          video.current.srcObject = s;
          void video.current.play();
        }
        timer = setInterval(async () => {
          if (!video.current) return;
          const achados = await detector.detect(video.current).catch(() => []);
          const lido = achados.find((a) => /^\d{6}$/.test(a.rawValue));
          if (lido) {
            setCodigo(lido.rawValue);
            setCamera(false);
          }
        }, 400);
      })
      .catch(() => {
        setErroCamera("Não foi possível abrir a câmera. Digite o código.");
        setCamera(false);
      });
    return () => {
      ativo = false;
      if (timer) clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [camera]);

  return (
    <form action={action} className="flex flex-col gap-3">
      {camera && (
        <video
          ref={video}
          muted
          playsInline
          aria-label="Câmera para ler o QR da reserva"
          className="aspect-square w-full rounded-[22px] bg-tinta object-cover"
        />
      )}
      <button
        type="button"
        onClick={() => {
          setErroCamera("");
          setCamera((c) => !c);
        }}
        className={botaoSecCls}
      >
        {camera ? "Fechar câmera" : "Escanear QR com a câmera"}
      </button>
      <Aviso erro={erroCamera} />
      <Campo rotulo="Ou digite o código de 6 dígitos">
        <input
          name="codigo"
          required
          pattern="\d{6}"
          maxLength={6}
          inputMode="numeric"
          autoComplete="off"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))}
          className={`${inputCls} text-center font-mono text-3xl tracking-[0.3em]`}
        />
      </Campo>
      <Aviso erro={state.error} mensagem={state.message} />
      <button disabled={pending || codigo.length !== 6} className={botaoCls}>
        {pending ? "Confirmando…" : "Confirmar entrega"}
      </button>
    </form>
  );
}
