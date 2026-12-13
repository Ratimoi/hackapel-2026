"use client";

import { useActionState } from "react";
import {
  confirmarEntrega,
  criarNecessidade,
  editarLocal,
  editarNecessidade,
  removerFoto,
} from "../actions";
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

const resumoCls =
  "flex min-h-11 cursor-pointer items-center text-sm font-semibold text-azul";

/** RF-07: edição do local, só para a Defesa Civil. */
export function FormEditarLocal({
  local,
}: {
  local: {
    id: string;
    nome: string;
    endereco: string;
    selo: string;
    simulado: boolean;
  };
}) {
  const [state, action, pending] = useActionState(editarLocal, inicial);
  return (
    <details>
      <summary className={resumoCls}>Editar local</summary>
      <form action={action} className="mt-2 flex flex-col gap-3">
        <input type="hidden" name="id" value={local.id} />
        <Campo rotulo="Nome">
          <input
            name="nome"
            required
            minLength={3}
            maxLength={120}
            defaultValue={local.nome}
            className={inputCls}
          />
        </Campo>
        <Campo rotulo="Endereço">
          <input
            name="endereco"
            maxLength={200}
            defaultValue={local.endereco}
            className={inputCls}
          />
        </Campo>
        <Campo rotulo="Selo">
          <select name="selo" defaultValue={local.selo} className={inputCls}>
            <option value="informado">Informado</option>
            <option value="comunidade">Confirmado pela comunidade</option>
            <option value="defesa_civil" disabled={local.simulado}>
              Confirmado pela Defesa Civil
              {local.simulado ? " (não vale para dado simulado)" : ""}
            </option>
          </select>
        </Campo>
        <Aviso erro={state.error} mensagem={state.message} />
        <button disabled={pending} className={botaoCls}>
          {pending ? "Salvando…" : "Salvar local"}
        </button>
      </form>
    </details>
  );
}

/** RF-07: edição do pedido, para Defesa Civil e coordenação do local. */
export function FormEditarNecessidade({
  necessidade,
  minimo,
}: {
  necessidade: { id: string; item: string; meta: number };
  /** Reservado + entregue: a meta não pode ficar abaixo disso. */
  minimo: number;
}) {
  const [state, action, pending] = useActionState(editarNecessidade, inicial);
  return (
    <details>
      <summary className={resumoCls}>Editar pedido</summary>
      <form action={action} className="mt-2 flex flex-col gap-3">
        <input type="hidden" name="id" value={necessidade.id} />
        <Campo rotulo="Item">
          <input
            name="item"
            required
            minLength={2}
            maxLength={120}
            defaultValue={necessidade.item}
            className={inputCls}
          />
        </Campo>
        <div className="grid grid-cols-2 gap-3">
          <Campo rotulo="Meta">
            <input
              name="meta"
              type="number"
              min={Math.max(1, minimo)}
              required
              inputMode="numeric"
              defaultValue={necessidade.meta}
              className={inputCls}
            />
          </Campo>
          <Campo rotulo="Vale por mais (horas)">
            <input
              name="horas"
              type="number"
              min={1}
              inputMode="numeric"
              placeholder="Manter"
              className={inputCls}
            />
          </Campo>
        </div>
        <Aviso erro={state.error} mensagem={state.message} />
        <button disabled={pending} className={botaoCls}>
          {pending ? "Salvando…" : "Salvar pedido"}
        </button>
      </form>
    </details>
  );
}

/** DEC-12: a Defesa Civil remove a foto do local, com motivo (vai para a auditoria). */
export function FormRemoverFoto({ local }: { local: string }) {
  const [state, action, pending] = useActionState(removerFoto, inicial);
  return (
    <details>
      <summary className={resumoCls}>Remover foto</summary>
      <form action={action} className="mt-2 flex flex-col gap-3">
        <input type="hidden" name="local" value={local} />
        <Campo rotulo="Motivo (fica registrado)">
          <input
            name="motivo"
            required
            minLength={10}
            maxLength={200}
            placeholder="Ex.: foto mostra o rosto de uma criança"
            className={inputCls}
          />
        </Campo>
        <p className="text-xs text-mudo">
          A foto sai do local na hora e o arquivo é apagado.
        </p>
        <Aviso erro={state.error} mensagem={state.message} />
        <button
          disabled={pending}
          className={`${botaoCls} bg-vermelho-escuro hover:bg-vermelho-escuro`}
        >
          {pending ? "Removendo…" : "Remover foto"}
        </button>
      </form>
    </details>
  );
}
