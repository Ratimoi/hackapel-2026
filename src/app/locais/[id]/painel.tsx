"use client";

import { useActionState } from "react";
import {
  confirmarEntrega,
  criarNecessidade,
  reservar,
  type FormState,
} from "../actions";
import { Campo, botaoCls, inputCls } from "@/components/ui";

const inicial: FormState = {};

function Aviso({ state }: { state: FormState }) {
  return (
    <>
      {state.error && (
        <p role="alert" className="text-sm text-vermelho-escuro">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="text-sm text-[#0a6b46]">
          {state.message}
        </p>
      )}
    </>
  );
}

export function FormReservar({
  necessidade,
  saldo,
}: {
  necessidade: string;
  saldo: number;
}) {
  const [state, action, pending] = useActionState(reservar, inicial);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="necessidade" value={necessidade} />
      <Campo rotulo="Quantidade que vou levar">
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
      <Aviso state={state} />
      <button disabled={pending || saldo <= 0} className={botaoCls}>
        {saldo <= 0 ? "Tudo reservado" : "Reservar"}
      </button>
    </form>
  );
}

export function FormNecessidade({ local }: { local: string }) {
  const [state, action, pending] = useActionState(criarNecessidade, inicial);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="local" value={local} />
      <Campo rotulo="Item">
        <input name="item" required minLength={2} className={inputCls} />
      </Campo>
      <Campo rotulo="Quantidade necessária (meta)">
        <input
          name="meta"
          type="number"
          min={1}
          required
          inputMode="numeric"
          className={inputCls}
        />
      </Campo>
      <Campo rotulo="Vale por quantas horas">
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
      <label className="flex items-center gap-2 text-sm">
        <input name="medicamento" type="checkbox" /> É medicamento (só a Defesa
        Civil verá)
      </label>
      <Aviso state={state} />
      <button disabled={pending} className={botaoCls}>
        Abrir necessidade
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
          className={inputCls}
        />
      </Campo>
      <Aviso state={state} />
      <button disabled={pending} className={botaoCls}>
        Confirmar entrega
      </button>
    </form>
  );
}
