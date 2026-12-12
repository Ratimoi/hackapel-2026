"use server";

import { revalidatePath } from "next/cache";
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
