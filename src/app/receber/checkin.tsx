"use client";

import { useActionState } from "react";
import { fazerCheckin } from "@/app/tarefas/actions";
import type { FormState } from "@/app/tarefas/actions";
import { Aviso, Campo, botaoCls, inputCls } from "@/components/ui";

export function CheckinVoluntario() {
  const [state, action, pending] = useActionState<FormState, FormData>(
    fazerCheckin,
    {},
  );
  return (
    <form action={action} className="flex flex-col gap-3">
      <h2 className="text-lg font-bold text-tinta">Check-in de voluntário</h2>
      <Campo rotulo="Código de 6 dígitos da inscrição">
        <input
          name="codigo"
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          className={inputCls}
          placeholder="000000"
        />
      </Campo>
      <Aviso erro={state.error} mensagem={state.message} />
      <button className={botaoCls} disabled={pending}>
        {pending ? "Registrando…" : "Registrar presença"}
      </button>
    </form>
  );
}
