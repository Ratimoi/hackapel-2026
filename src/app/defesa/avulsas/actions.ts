"use server";

import { revalidatePath } from "next/cache";
import { getPerfil } from "@/lib/perfil";
import { mensagemErro } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string };

async function soDefesaCivil() {
  const { papel } = await getPerfil();
  return papel === "defesa_civil";
}

export async function registrarAvulsa(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!(await soDefesaCivil())) return { error: "Só a Defesa Civil." };
  const quantidade = Number(formData.get("quantidade"));
  if (!Number.isInteger(quantidade) || quantidade <= 0)
    return { error: "A quantidade precisa ser maior que zero." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("registrar_entrada_avulsa", {
    p_necessidade: String(formData.get("necessidade")),
    p_quantidade: quantidade,
    p_observacao: String(formData.get("observacao") ?? ""),
  });
  if (error) return { error: mensagemErro(error) };
  revalidatePath("/defesa/avulsas");
  return {
    message: "Entrada registrada. Ela só conta depois de confirmada.",
  };
}

export async function confirmarLote(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!(await soDefesaCivil())) return { error: "Só a Defesa Civil." };
  const ids = formData.getAll("avulsa").map(String);
  if (ids.length === 0) return { error: "Marque ao menos uma entrada." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("confirmar_avulsas", {
    p_ids: ids,
  });
  if (error) return { error: mensagemErro(error) };
  revalidatePath("/", "layout");
  return { message: `${data} entrada(s) confirmada(s).` };
}
