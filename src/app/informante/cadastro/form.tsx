"use client";

import { useActionState } from "react";
import { cadastrarInformante } from "../actions";
import { Aviso, Campo, botaoCls, inputCls } from "@/components/ui";
import type { FormState } from "@/lib/form";

export function FormCadastro({ nomeInicial }: { nomeInicial: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    cadastrarInformante,
    {},
  );
  return (
    <form action={action} className="flex flex-col gap-3">
      <Campo rotulo="Nome completo">
        <input
          name="nome"
          required
          minLength={5}
          maxLength={120}
          autoComplete="name"
          defaultValue={nomeInicial}
          className={inputCls}
        />
      </Campo>
      <Campo rotulo="CPF">
        <input
          name="cpf"
          required
          inputMode="numeric"
          autoComplete="off"
          placeholder="000.000.000-00"
          maxLength={14}
          className={inputCls}
        />
      </Campo>
      <Campo rotulo="Telefone com DDD">
        <input
          name="telefone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="(53) 99999-0000"
          className={inputCls}
        />
      </Campo>
      <label className="flex items-start gap-3 text-sm text-texto">
        <input
          name="consentimento"
          type="checkbox"
          required
          className="mt-0.5 h-5 w-5 shrink-0"
        />
        <span>
          Autorizo a Defesa Civil a usar meu nome, CPF e telefone apenas para
          verificar quem informa locais de ajuda. Esses dados nunca aparecem
          para o público e posso pedir a exclusão quando não houver locais
          criados por mim.
        </span>
      </label>
      <Aviso erro={state.error} mensagem={state.message} />
      <button disabled={pending} className={botaoCls}>
        {pending ? "Enviando…" : "Enviar cadastro"}
      </button>
    </form>
  );
}
