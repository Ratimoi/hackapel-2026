"use client";

import { useActionState } from "react";
import { enviarMensagens, type LoraState } from "./actions";
import { Aviso, Campo, botaoCls, inputCls } from "@/components/ui";

const EXEMPLO = `NOVO;ALOJ;R GOMES CARNEIRO 1200 NAVEGANTES;83P
NEC;L1;ARROZ 15KG;AGUA 100L;URG
TAREFA;L1;LIMPEZA;10P;SAB 9H
OK;L1;ARROZ`;

export function Simulador() {
  const [state, action, pending] = useActionState<LoraState, FormData>(
    enviarMensagens,
    {},
  );
  return (
    <form action={action} className="flex flex-col gap-3">
      <Campo rotulo="Mensagens (uma por linha)">
        <textarea
          name="mensagens"
          rows={6}
          defaultValue={EXEMPLO}
          className={`${inputCls} py-3 font-mono text-[13px]`}
          spellCheck={false}
        />
      </Campo>
      <p className="text-[13px] text-mudo">
        Troque <b>L1</b> pelo código que o <b>NOVO</b> devolver. Tudo o que
        entra por aqui é marcado como <b>simulado</b>: não há rádio real.
      </p>
      <Aviso erro={state.error} />
      <button className={botaoCls} disabled={pending}>
        {pending ? "Enviando…" : "Enviar mensagens simuladas"}
      </button>
      {state.linhas && (
        <ul className="flex flex-col gap-2" aria-live="polite">
          {state.linhas.map((l, i) => (
            <li
              key={i}
              className={`rounded-2xl px-4 py-3 text-sm ${l.ok ? "bg-verde-claro text-verde" : "bg-vermelho-claro text-vermelho-escuro"}`}
            >
              <code className="block text-[12px] opacity-80">{l.mensagem}</code>
              <span className="font-medium">
                {l.ok ? "OK: " : "Erro: "}
                {l.resultado}
              </span>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
