"use client";

import { useActionState, useState } from "react";
import { definirOrigem } from "./actions";
import { Aviso, Campo, botaoCls, inputCls } from "@/components/ui";
import type { FormState } from "@/lib/form";

const inicial: FormState = {};

/**
 * RF-09: a Defesa Civil classifica a origem de um local ou pedido. "Real" exige
 * a fonte e grava a hora da verificação; simulado tira o selo da Defesa Civil.
 */
export function FormOrigem({
  entidade,
  id,
  origem,
  fonte,
}: {
  entidade: "local" | "necessidade";
  id: string;
  origem: string;
  fonte: string | null;
}) {
  const [state, action, pending] = useActionState(definirOrigem, inicial);
  const [escolha, setEscolha] = useState(origem);
  return (
    <details>
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-azul">
        Classificar origem
      </summary>
      <form action={action} className="mt-2 flex flex-col gap-3">
        <input type="hidden" name="entidade" value={entidade} />
        <input type="hidden" name="id" value={id} />
        <Campo rotulo="Origem do dado">
          <select
            name="origem"
            value={escolha}
            onChange={(e) => setEscolha(e.target.value)}
            className={inputCls}
          >
            <option value="real">Real (verificado)</option>
            <option value="pendente">Aguardando verificação</option>
            <option value="simulado">Simulado (demonstração)</option>
          </select>
        </Campo>
        {escolha === "real" && (
          <Campo rotulo="Fonte">
            <input
              name="fonte"
              required
              minLength={3}
              maxLength={120}
              defaultValue={fonte ?? ""}
              placeholder="Ex.: Defesa Civil de Pelotas, vistoria no local"
              className={inputCls}
            />
          </Campo>
        )}
        <Aviso erro={state.error} mensagem={state.message} />
        <button disabled={pending} className={botaoCls}>
          {pending ? "Salvando…" : "Salvar origem"}
        </button>
      </form>
    </details>
  );
}
