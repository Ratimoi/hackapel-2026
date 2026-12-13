"use client";

import { inicialMaiuscula } from "@/lib/formato";
import { useActionState } from "react";
import { confirmarLote, registrarAvulsa } from "./actions";
import { Aviso, Campo, botaoCls, cartaoCls, inputCls } from "@/components/ui";
import type { FormState } from "@/lib/form";

export type Pedido = { id: string; rotulo: string };
export type Pendente = { id: string; rotulo: string; quantidade: number };

export function NovaAvulsa({ pedidos }: { pedidos: Pedido[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    registrarAvulsa,
    {},
  );
  return (
    <form action={action} className={`${cartaoCls} flex flex-col gap-3 p-4`}>
      <h2 className="text-lg font-bold text-tinta">Registrar entrada avulsa</h2>
      <Campo rotulo="Pedido">
        <select name="necessidade" required className={inputCls}>
          {pedidos.map((p) => (
            <option key={p.id} value={p.id}>
              {inicialMaiuscula(p.rotulo)}
            </option>
          ))}
        </select>
      </Campo>
      <Campo rotulo="Quantidade recebida">
        <input
          name="quantidade"
          type="number"
          min={1}
          required
          className={inputCls}
        />
      </Campo>
      <Campo rotulo="Observação (opcional)">
        <input name="observacao" maxLength={200} className={inputCls} />
      </Campo>
      <Aviso erro={state.error} mensagem={state.message} />
      <button className={botaoCls} disabled={pending}>
        {pending ? "Registrando…" : "Registrar"}
      </button>
    </form>
  );
}

export function LoteAvulsas({ pendentes }: { pendentes: Pendente[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    confirmarLote,
    {},
  );
  return (
    <form action={action} className={`${cartaoCls} flex flex-col gap-3 p-4`}>
      <h2 className="text-lg font-bold text-tinta">Aguardando confirmação</h2>
      {pendentes.length === 0 && (
        <p className="text-sm text-mudo">Nenhuma entrada pendente.</p>
      )}
      {pendentes.map((p) => (
        <label key={p.id} className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="avulsa"
            value={p.id}
            className="h-5 w-5"
          />
          <span>
            {p.quantidade} × {p.rotulo}
          </span>
        </label>
      ))}
      <Aviso erro={state.error} mensagem={state.message} />
      {pendentes.length > 0 && (
        <button className={botaoCls} disabled={pending}>
          {pending ? "Confirmando…" : "Confirmar selecionadas"}
        </button>
      )}
    </form>
  );
}
