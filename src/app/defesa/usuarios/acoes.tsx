"use client";

import { useActionState } from "react";
import { desbloquearCriacao, definirPapel } from "../actions";
import { Aviso, botaoSecCls, inputCls } from "@/components/ui";
import type { FormState } from "@/lib/form";

const inicial: FormState = {};

export const PAPEIS = {
  cidadao: "Cidadão (doador)",
  informante: "Informante",
  coordenador: "Coordenador",
  defesa_civil: "Defesa Civil",
} as const;

/** Troca o papel de uma pessoa. Informante e coordenador exigem cadastro verificado. */
export function FormPapel({
  user,
  nome,
  papel,
}: {
  user: string;
  nome: string;
  papel: string;
}) {
  const [state, action, pending] = useActionState(definirPapel, inicial);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="user" value={user} />
      <div className="flex flex-wrap gap-2">
        <select
          name="papel"
          defaultValue={papel}
          aria-label={`Papel de ${nome}`}
          className={`${inputCls} min-h-11 flex-1`}
        >
          {Object.entries(PAPEIS).map(([valor, rotulo]) => (
            <option key={valor} value={valor}>
              {rotulo}
            </option>
          ))}
        </select>
        <button
          disabled={pending}
          aria-label={`Salvar papel de ${nome}`}
          className={`${botaoSecCls} min-h-11 px-4 text-[13px]`}
        >
          {pending ? "Salvando…" : "Salvar"}
        </button>
      </div>
      <Aviso erro={state.error} mensagem={state.message} />
    </form>
  );
}

/** Devolve a permissão de criar locais e pedidos a quem foi bloqueado. */
export function FormDesbloquear({
  user,
  nome,
}: {
  user: string;
  nome: string;
}) {
  const [state, action, pending] = useActionState(desbloquearCriacao, inicial);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="user" value={user} />
      <button
        disabled={pending}
        aria-label={`Liberar criação de locais para ${nome}`}
        className={`${botaoSecCls} min-h-11 px-4 text-[13px]`}
      >
        {pending ? "Liberando…" : "Liberar criação de locais"}
      </button>
      <Aviso erro={state.error} mensagem={state.message} />
    </form>
  );
}
