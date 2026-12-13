"use client";

import { Suspense, useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { login, reenviarConfirmacao, signup } from "./actions";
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

type Modo = "entrar" | "criar";

export default function LoginPage() {
  const [modo, setModo] = useState<Modo>("entrar");
  const [chave, setChave] = useState(0);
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

        <Suspense>
          <AvisoLinkInvalido />
        </Suspense>

        {criar ? (
          <FormCriar
            key={`criar-${chave}`}
            onOutroEmail={() => setChave((c) => c + 1)}
          />
        ) : (
          <FormEntrar key="entrar" />
        )}
      </div>
    </Pagina>
  );
}

function AvisoLinkInvalido() {
  const erro = useSearchParams().get("erro");
  if (erro !== "link") return null;
  return (
    <p
      role="alert"
      className="rounded-2xl bg-amarelo-claro px-4 py-3 text-sm font-medium text-amarelo-escuro"
    >
      Esse link de confirmação não funcionou. Ele vale por 1 hora e só pode ser
      usado uma vez. Se você já confirmou, é só entrar. Se não, entre com seu
      e-mail e senha e peça um novo e-mail de confirmação.
    </p>
  );
}

function Reenviar({ email }: { email: string }) {
  const [state, action, pending] = useActionState(reenviarConfirmacao, initial);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="email" value={email} />
      <Aviso erro={state.error} mensagem={state.message} />
      <button disabled={pending} className={botaoSecCls}>
        {pending ? "Enviando…" : "Reenviar e-mail de confirmação"}
      </button>
    </form>
  );
}

function PainelConfirmacao({
  email,
  onOutroEmail,
}: {
  email: string;
  onOutroEmail: () => void;
}) {
  return (
    <div className="flex flex-col gap-4" role="status">
      <div className="rounded-2xl bg-azul-claro px-4 py-4 text-azul-escuro">
        <p className="text-lg font-bold">Quase lá: confirme seu e-mail</p>
        <p className="mt-1 text-sm">
          Enviamos uma mensagem para{" "}
          <strong className="break-all">{email}</strong>. Sua conta só fica
          ativa depois desse passo.
        </p>
      </div>
      <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
        <li>Abra o seu e-mail.</li>
        <li>
          Toque em <strong>Confirmar meu e-mail</strong>.
        </li>
        <li>Pronto: você entra no app automaticamente.</li>
      </ol>
      <p className="rounded-2xl bg-amarelo-claro px-4 py-3 text-sm text-amarelo-escuro">
        Não chegou? Veja a caixa de <strong>spam</strong> e a aba{" "}
        <strong>Promoções</strong>. A mensagem pode levar alguns minutos.
      </p>
      <Reenviar email={email} />
      <button
        type="button"
        onClick={onOutroEmail}
        className="text-sm font-medium text-azul underline"
      >
        Errei o e-mail, usar outro
      </button>
    </div>
  );
}

function FormEntrar() {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <>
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
      {state.naoConfirmado && state.email && <Reenviar email={state.email} />}
    </>
  );
}

function FormCriar({ onOutroEmail }: { onOutroEmail: () => void }) {
  const [state, action, pending] = useActionState(signup, initial);
  if (state.naoConfirmado && state.email && !state.error)
    return (
      <PainelConfirmacao email={state.email} onOutroEmail={onOutroEmail} />
    );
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
