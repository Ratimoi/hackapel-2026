"use client";

import { inicialMaiuscula } from "@/lib/formato";
import { useActionState } from "react";
import { criarTarefa } from "./actions";
import { Aviso, Campo, botaoCls, cartaoCls, inputCls } from "@/components/ui";
import type { FormState } from "@/lib/form";

export function NovaTarefa({
  locais,
}: {
  locais: { id: string; nome: string }[];
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    criarTarefa,
    {},
  );
  return (
    <form action={action} className={`${cartaoCls} flex flex-col gap-3 p-4`}>
      <h2 className="text-lg font-bold text-tinta">Nova tarefa</h2>
      <Campo rotulo="Local">
        <select name="local" required className={inputCls}>
          {locais.map((l) => (
            <option key={l.id} value={l.id}>
              {inicialMaiuscula(l.nome)}
            </option>
          ))}
        </select>
      </Campo>
      <Campo rotulo="O que precisa ser feito">
        <input
          name="titulo"
          required
          minLength={2}
          maxLength={120}
          className={inputCls}
          placeholder="Ex.: Triagem de doações"
        />
      </Campo>
      <div className="grid grid-cols-2 gap-3">
        <Campo rotulo="Vagas">
          <input
            name="vagas"
            type="number"
            min={1}
            max={500}
            defaultValue={5}
            required
            className={inputCls}
          />
        </Campo>
        <Campo rotulo="Duração (horas)">
          <input
            name="horas"
            type="number"
            min={1}
            max={24}
            defaultValue={3}
            required
            className={inputCls}
          />
        </Campo>
      </div>
      <Campo rotulo="Início (horário de Brasília)">
        <input
          name="inicio"
          type="datetime-local"
          required
          className={inputCls}
        />
      </Campo>
      <Aviso erro={state.error} mensagem={state.message} />
      <button className={botaoCls} disabled={pending}>
        {pending ? "Criando…" : "Criar tarefa"}
      </button>
    </form>
  );
}
