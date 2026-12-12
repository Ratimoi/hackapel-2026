"use client";

import { useActionState } from "react";
import {
  confirmarEntrega,
  criarNecessidade,
  reservar,
  type FormState,
} from "../actions";
import { Aviso, Campo, botaoCls, inputCls } from "@/components/ui";

const inicial: FormState = {};

export function FormReservar({
  necessidade,
  saldo,
}: {
  necessidade: string;
  saldo: number;
}) {
  const [state, action, pending] = useActionState(reservar, inicial);
  if (saldo <= 0)
    return (
      <p className="mt-3 rounded-2xl bg-[#ecedef] px-4 py-3 text-sm font-medium text-texto">
        Tudo já está reservado. Se alguma reserva vencer, o saldo volta.
      </p>
    );
  return (
    <form action={action} className="mt-3 flex flex-col gap-2">
      <input type="hidden" name="necessidade" value={necessidade} />
      <Campo rotulo={`Quantidade que vou levar (até ${saldo})`}>
        <input
          name="quantidade"
          type="number"
          min={1}
          max={saldo}
          defaultValue={1}
          required
          inputMode="numeric"
          className={inputCls}
        />
      </Campo>
      <Aviso erro={state.error} mensagem={state.message} />
      <button disabled={pending} className={botaoCls}>
        {pending ? "Reservando…" : "Reservar e receber o QR"}
      </button>
      <p className="text-xs text-mudo">
        A reserva vale por 2 horas. Você recebe um QR e um código de 6 dígitos
        para mostrar na entrega.
      </p>
    </form>
  );
}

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
