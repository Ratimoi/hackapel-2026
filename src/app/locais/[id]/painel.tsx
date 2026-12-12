"use client";

import { useActionState } from "react";
import { confirmarEntrega, criarNecessidade } from "../actions";
import { Aviso, Campo, botaoCls, inputCls } from "@/components/ui";
import type { FormState } from "@/lib/form";

const inicial: FormState = {};

export function FormNecessidade({ local }: { local: string }) {
  const [state, action, pending] = useActionState(criarNecessidade, inicial);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="local" value={local} />
      <Campo rotulo="Item">
        <input
          name="item"
          required
          minLength={2}
          maxLength={120}
          placeholder="Ex.: Água potável (garrafas 1,5 L)"
          className={inputCls}
        />
      </Campo>
      <div className="grid grid-cols-2 gap-3">
        <Campo rotulo="Quantidade (meta)">
          <input
            name="meta"
            type="number"
            min={1}
            required
            inputMode="numeric"
            className={inputCls}
          />
        </Campo>
        <Campo rotulo="Vale por (horas)">
          <input
            name="horas"
            type="number"
            min={1}
            defaultValue={24}
            required
            inputMode="numeric"
            className={inputCls}
          />
        </Campo>
      </div>
      <label className="flex min-h-11 items-center gap-2 text-sm text-texto">
        <input name="urgente" type="checkbox" className="h-5 w-5" /> Urgente
        (aparece primeiro na lista)
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm text-texto">
        <input name="medicamento" type="checkbox" className="h-5 w-5" /> É
        medicamento (só a Defesa Civil verá)
      </label>
      <Aviso erro={state.error} mensagem={state.message} />
      <button disabled={pending} className={botaoCls}>
        {pending ? "Abrindo…" : "Abrir necessidade"}
      </button>
    </form>
  );
}

export function FormConfirmar() {
  const [state, action, pending] = useActionState(confirmarEntrega, inicial);
  return (
    <form action={action} className="flex flex-col gap-2">
      <Campo rotulo="Código de 6 dígitos da entrega">
        <input
          name="codigo"
          required
          pattern="\d{6}"
          maxLength={6}
          inputMode="numeric"
          autoComplete="off"
          className={`${inputCls} text-center font-mono text-2xl tracking-[0.3em]`}
        />
      </Campo>
      <Aviso erro={state.error} mensagem={state.message} />
      <button disabled={pending} className={botaoCls}>
        {pending ? "Confirmando…" : "Confirmar entrega"}
      </button>
    </form>
  );
}
