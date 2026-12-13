"use client";

import { useActionState, useState } from "react";
import { login, signup } from "./actions";
import {
  Aviso,
  Campo,
  Pagina,
  botaoCls,
  cartaoCls,
  inputCls,
} from "@/components/ui";
import type { FormState } from "@/lib/form";

const initial: FormState = {};

type Modo = "entrar" | "criar";

export default function LoginPage() {
  const [modo, setModo] = useState<Modo>("entrar");
  const criar = modo === "criar";

  return (
    <Pagina
      titulo={criar ? "Criar conta" : "Entrar"}
      subtitulo={
        criar
          ? "Crie sua conta para reservar e acompanhar doações."
          : "Entre para reservar uma doação."
      }
      largura="max-w-md"
    >
      <div className={`${cartaoCls} flex flex-col gap-4 p-5`}>
        <div
          role="tablist"
          aria-label="Entrar ou criar conta"
          className="grid grid-cols-2 gap-1 rounded-lg bg-areia p-1"
        >
          {(
            [
              ["entrar", "Já tenho conta"],
              ["criar", "Sou novo aqui"],
            ] as const
          ).map(([valor, rotulo]) => (
            <button
              key={valor}
              type="button"
              role="tab"
              aria-selected={modo === valor}
              onClick={() => setModo(valor)}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                modo === valor ? "bg-white shadow-sm" : "opacity-70"
              }`}
            >
              {rotulo}
            </button>
          ))}
        </div>

        {criar ? <FormCriar key="criar" /> : <FormEntrar key="entrar" />}
      </div>
    </Pagina>
  );
}

function FormEntrar() {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form action={action} className="flex flex-col gap-3">
      <Campo rotulo="E-mail">
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          className={inputCls}
        />
      </Campo>
      <Campo rotulo="Senha">
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputCls}
        />
      </Campo>
      <Aviso erro={state.error} mensagem={state.message} />
      <button disabled={pending} className={botaoCls}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}

function FormCriar() {
  const [state, action, pending] = useActionState(signup, initial);
  return (
    <form action={action} className="flex flex-col gap-3">
      <Campo rotulo="Nome">
        <input
          name="nome"
          autoComplete="name"
          maxLength={80}
          className={inputCls}
        />
      </Campo>
      <Campo rotulo="E-mail">
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          className={inputCls}
        />
      </Campo>
      <Campo rotulo="Senha (mínimo 8 caracteres)">
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className={inputCls}
        />
      </Campo>
      <Aviso erro={state.error} mensagem={state.message} />
      <button disabled={pending} className={botaoCls}>
        {pending ? "Criando…" : "Criar conta"}
      </button>
    </form>
  );
}
