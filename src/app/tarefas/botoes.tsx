"use client";

import { useActionState } from "react";
import { cancelarInscricao, inscrever } from "./actions";
import { botaoCls, botaoSecCls } from "@/components/ui";
import type { FormState } from "@/lib/form";

function Erro({ texto }: { texto?: string }) {
  return texto ? (
    <p role="alert" className="w-full text-sm text-vermelho-escuro">
      {texto}
    </p>
  ) : null;
}

export function BotaoInscrever({ tarefa }: { tarefa: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    inscrever,
    {},
  );
  return (
    <form action={action} className="flex flex-col items-end gap-2">
      <input type="hidden" name="tarefa" value={tarefa} />
      <button disabled={pending} className={botaoCls}>
        {pending ? "Inscrevendo…" : "Quero ajudar"}
      </button>
      <Erro texto={state.error} />
    </form>
  );
}

export function BotaoCancelarInscricao({ inscricao }: { inscricao: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    cancelarInscricao,
    {},
  );
  return (
    <form action={action} className="flex flex-col items-end gap-2">
      <input type="hidden" name="inscricao" value={inscricao} />
      <button disabled={pending} className={botaoSecCls}>
        {pending ? "Cancelando…" : "Cancelar inscrição"}
      </button>
      <Erro texto={state.error} />
    </form>
  );
}
