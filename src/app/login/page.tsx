"use client";

import { useActionState } from "react";
import { login, signup } from "./actions";
import {
  Aviso,
  Campo,
  Pagina,
  botaoCls,
  botaoSecCls,
  cartaoCls,
  inputCls,
} from "@/components/ui";
import type { FormState } from "@/lib/form";

const initial: FormState = {};

export default function LoginPage() {
  const [loginState, loginAction, loginPending] = useActionState(
    login,
    initial,
  );
  const [signupState, signupAction, signupPending] = useActionState(
    signup,
    initial,
  );
  const state =
    signupState.error || signupState.message ? signupState : loginState;
  const pending = loginPending || signupPending;

  return (
    <Pagina
      titulo="Entrar"
      subtitulo="Para reservar uma doação basta ter uma conta."
      largura="max-w-md"
    >
      <form className={`${cartaoCls} flex flex-col gap-3 p-5`}>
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
            autoComplete="current-password"
            minLength={8}
            required
            className={inputCls}
          />
        </Campo>
        <Campo rotulo="Nome (só para criar conta)">
          <input
            name="nome"
            autoComplete="name"
            maxLength={80}
            className={inputCls}
          />
        </Campo>
        <Aviso erro={state.error} mensagem={state.message} />
        <button
          formAction={loginAction}
          disabled={pending}
          className={botaoCls}
        >
          Entrar
        </button>
        <button
          formAction={signupAction}
          disabled={pending}
          className={botaoSecCls}
        >
          Criar conta
        </button>
      </form>
    </Pagina>
  );
}
