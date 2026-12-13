"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/form";

function credentials(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  return { email, password };
}

export async function login(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { email, password } = credentials(formData);
  if (!email || !password) return { error: "Informe e-mail e senha." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "email_not_confirmed")
      return {
        error:
          "Seu e-mail ainda não foi confirmado. Abra o link que enviamos para a sua caixa de entrada (veja também o spam).",
        email,
        naoConfirmado: true,
      };
    return { error: "E-mail ou senha inválidos." };
  }

  redirect("/conta");
}

export async function signup(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { email, password } = credentials(formData);
  const nome = String(formData.get("nome") ?? "")
    .trim()
    .slice(0, 80);
  if (!email || !password) return { error: "Informe e-mail e senha." };
  if (password.length < 8)
    return { error: "A senha precisa ter ao menos 8 caracteres." };

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
      data: nome ? { nome } : undefined,
    },
  });
  if (error) {
    if (error.code === "over_email_send_rate_limit")
      return {
        error:
          "Muitos e-mails enviados em pouco tempo. Aguarde alguns minutos e tente de novo.",
      };
    if (error.code === "email_address_not_authorized")
      return {
        error:
          "Não foi possível enviar o e-mail de confirmação para este endereço agora. Tente outro e-mail ou fale com a organização.",
      };
    return { error: "Não foi possível criar a conta." };
  }

  // Com confirmação de e-mail ativa, não há sessão até o usuário clicar no link.
  if (!data.session) return { email, naoConfirmado: true };

  redirect("/conta");
}

export async function reenviarConfirmacao(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Informe o e-mail." };

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) {
    if (error.code === "over_email_send_rate_limit")
      return {
        email,
        error: "Aguarde cerca de 1 minuto antes de pedir outro e-mail.",
      };
    return { email, error: "Não foi possível reenviar o e-mail agora." };
  }
  return {
    email,
    message: "Enviamos o e-mail de novo. Confira também o spam.",
  };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
