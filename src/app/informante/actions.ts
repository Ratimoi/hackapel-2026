"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mensagemErro } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string };

export async function cadastrarInformante(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.rpc("cadastrar_informante", {
    p_nome: String(formData.get("nome") ?? ""),
    p_cpf: String(formData.get("cpf") ?? ""),
    p_telefone: String(formData.get("telefone") ?? ""),
    p_consentimento: formData.get("consentimento") === "on",
  });
  if (error) return { error: mensagemErro(error) };

  revalidatePath("/informante/cadastro");
  return {
    message:
      "Cadastro enviado. A Defesa Civil vai conferir seus dados e liberar o acesso.",
  };
}

export async function excluirMeusDados(): Promise<void> {
  const supabase = await createClient();
  await supabase.rpc("excluir_meus_dados");
  revalidatePath("/informante/cadastro");
}
