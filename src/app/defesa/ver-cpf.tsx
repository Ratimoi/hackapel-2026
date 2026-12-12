"use client";

import { useActionState } from "react";
import { verCpf, type CpfState } from "./actions";
import { Aviso, botaoSecCls, inputCls } from "@/components/ui";

export function VerCpf({ user }: { user: string }) {
  const [state, action, pending] = useActionState<CpfState, FormData>(
    verCpf,
    {},
  );
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="user" value={user} />
      <input
        name="motivo"
        required
        minLength={10}
        placeholder="Motivo da consulta (fica registrado)"
        aria-label="Motivo da consulta do CPF"
        className={inputCls}
      />
      <button disabled={pending} className={botaoSecCls}>
        Ver CPF
      </button>
      {state.cpf && (
        <p className="rounded-2xl bg-amarelo-claro px-4 py-3 font-mono text-base font-semibold text-tinta">
          {state.cpf}
        </p>
      )}
      <Aviso erro={state.error} />
    </form>
  );
}
