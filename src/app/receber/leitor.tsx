"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { enfileirar, lerFila, remover, type Pendente } from "./fila";
import { confirmarEntrega } from "@/app/locais/actions";
import { AvisoConexao } from "@/components/aviso-conexao";
import { Aviso, Campo, botaoCls, botaoSecCls, inputCls } from "@/components/ui";
import type { FormState } from "@/lib/form";

const GUARDADA =
  "Sem internet: a confirmação ficou guardada neste aparelho e será enviada quando a conexão voltar.";

// BarcodeDetector ainda não está nos tipos do TypeScript.
type Detector = {
  detect(img: HTMLVideoElement): Promise<{ rawValue: string }[]>;
};
type DetectorCtor = new (opts: { formats: string[] }) => Detector;

export function ReceberEntrega() {
  // RF-13: uma chave de idempotência por código, repetida em toda tentativa.
  const chaves = useRef(new Map<string, string>());
  const chaveDo = (c: string) => {
    let chave = chaves.current.get(c);
    if (!chave) {
      chave = crypto.randomUUID();
      chaves.current.set(c, chave);
    }
    return chave;
  };
  const [codigo, setCodigo] = useState("");
  const [pendentes, setPendentes] = useState<Pendente[]>([]);
  const [enviadas, setEnviadas] = useState<string[]>([]);

  const [state, action, pending] = useActionState<FormState, FormData>(
    async (prev, formData) => {
      const c = String(formData.get("codigo") ?? "").trim();
      const chave = chaveDo(c);
      formData.set("chave", chave);
      const guardar = () => {
        enfileirar({ codigo: c, chave, quando: Date.now() });
        setPendentes(lerFila());
        setCodigo("");
        return { message: GUARDADA };
      };
      if (!navigator.onLine) return guardar();
      try {
        const r = await confirmarEntrega(prev, formData);
        chaves.current.delete(c);
        return r;
      } catch {
        // A server action rejeita quando a rede cai no meio do envio.
        return guardar();
      }
    },
    {},
  );

  // Envia o que ficou guardado: ao abrir a tela e quando a conexão volta.
  const sincronizar = useCallback(async () => {
    for (const p of lerFila()) {
      if (!navigator.onLine) break;
      const dados = new FormData();
      dados.set("codigo", p.codigo);
      dados.set("chave", p.chave);
      let r: FormState;
      try {
        r = await confirmarEntrega({}, dados);
      } catch {
        break; // ainda sem conexão: tenta de novo no próximo "online"
      }
      remover(p.chave);
      setEnviadas((e) => [
        ...e,
        `Código ${p.codigo}: ${r.error ?? r.message ?? "enviado"}`,
      ]);
    }
    setPendentes(lerFila());
  }, []);

  useEffect(() => {
    queueMicrotask(() => void sincronizar());
    window.addEventListener("online", sincronizar);
    return () => window.removeEventListener("online", sincronizar);
  }, [sincronizar]);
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
      <AvisoConexao texto="Pode continuar: as confirmações ficam guardadas neste aparelho e são enviadas quando a conexão voltar." />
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
          aria-label="Código de 6 dígitos da reserva"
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
      {pendentes.length > 0 && (
        <div
          role="status"
          className="rounded-2xl bg-amarelo-claro px-4 py-3 text-sm text-tinta"
        >
          <p className="font-semibold">
            {pendentes.length === 1
              ? "1 confirmação esperando internet"
              : `${pendentes.length} confirmações esperando internet`}
          </p>
          <p className="mt-0.5 font-mono">
            {pendentes.map((p) => p.codigo).join(" · ")}
          </p>
        </div>
      )}
      {enviadas.length > 0 && (
        <div role="status" className="rounded-2xl bg-white px-4 py-3 text-sm">
          <p className="font-semibold text-tinta">
            Enviadas depois que a conexão voltou
          </p>
          <ul className="mt-1 flex flex-col gap-0.5 text-texto">
            {enviadas.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}
