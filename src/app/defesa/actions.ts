"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/form";
import { mensagemErro } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

export type CpfState = { error?: string; cpf?: string };

export async function verificarInformante(formData: FormData): Promise<void> {
  const supabase = await createClient();
  await supabase.rpc("verificar_informante", {
    p_user: String(formData.get("user")),
    p_aprovar: formData.get("aprovar") === "sim",
  });
  revalidatePath("/defesa");
}

/** Revela o CPF de um informante. A leitura é auditada e exige um motivo. */
export async function verCpf(
  _prev: CpfState,
  formData: FormData,
): Promise<CpfState> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("ver_cpf_informante", {
    p_user: String(formData.get("user")),
    p_motivo: String(formData.get("motivo") ?? ""),
  });
  if (error) return { error: mensagemErro(error) };
  const d = String(data);
  return {
    cpf: `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`,
  };
}

/** RF-09: classifica a origem de um local ou pedido. "Real" exige fonte. */
export async function definirOrigem(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const origem = String(formData.get("origem") ?? "");
  const fonte = String(formData.get("fonte") ?? "").trim();
  if (origem === "real" && fonte.length < 3)
    return { error: "Dado real precisa informar a fonte." };

  const { error } = await supabase.rpc("definir_origem", {
    p_entidade: String(formData.get("entidade")),
    p_id: String(formData.get("id")),
    p_origem: origem,
    p_fonte: origem === "real" ? fonte : undefined,
  });
  if (error) return { error: mensagemErro(error) };

  revalidatePath("/defesa");
  revalidatePath("/locais", "layout");
  revalidatePath("/transparencia");
  return { message: "Origem atualizada." };
}

/** Define o papel de uma pessoa (só Defesa Civil; auditado no banco). */
export async function definirPapel(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("definir_papel", {
    p_user: String(formData.get("user")),
    p_papel: String(formData.get("papel")),
  });
  if (error) return { error: mensagemErro(error) };
  revalidatePath("/defesa/usuarios");
  return { message: "Papel atualizado." };
}

/** Libera de novo a criação de locais e pedidos para quem foi bloqueado. */
export async function desbloquearCriacao(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("desbloquear_criacao", {
    p_user: String(formData.get("user")),
  });
  if (error) return { error: mensagemErro(error) };
  revalidatePath("/defesa/usuarios");
  return { message: "Criação liberada." };
}
