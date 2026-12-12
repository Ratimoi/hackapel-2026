"use client";

import { useActionState } from "react";
import { login, signup, type FormState } from "./actions";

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
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">Entrar</h1>
      <form className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          E-mail
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            className="rounded border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Nome (só para criar conta; aparece nos locais que você criar)
          <input
            name="nome"
            autoComplete="name"
            maxLength={80}
            className="rounded border border-zinc-300 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Senha
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            minLength={8}
            required
            className="rounded border border-zinc-300 px-3 py-2"
          />
        </label>
        {state.error && (
          <p role="alert" className="text-sm text-red-600">
            {state.error}
          </p>
        )}
        {state.message && (
          <p role="status" className="text-sm text-green-700">
            {state.message}
          </p>
        )}
        <div className="flex gap-2">
          <button
            formAction={loginAction}
            disabled={pending}
            className="flex-1 rounded bg-black px-3 py-2 text-white disabled:opacity-50"
          >
            Entrar
          </button>
          <button
            formAction={signupAction}
            disabled={pending}
            className="flex-1 rounded border border-zinc-300 px-3 py-2 disabled:opacity-50"
          >
            Criar conta
          </button>
        </div>
      </form>
    </main>
  );
}
