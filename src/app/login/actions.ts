"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string };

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
  if (error) return { error: "E-mail ou senha inválidos." };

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
  if (error) return { error: "Não foi possível criar a conta." };

  // Com confirmação de e-mail ativa, não há sessão até o usuário clicar no link.
  if (!data.session)
    return { message: "Enviamos um link de confirmação para o seu e-mail." };

  redirect("/conta");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
