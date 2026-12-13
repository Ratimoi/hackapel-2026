"use server";

import { revalidatePath } from "next/cache";
import { mensagemErro } from "@/lib/rotulos";
import type { FormState } from "@/lib/form";
import { usuarioOuLogin } from "@/lib/supabase/sessao";

// Devolvem o erro do banco ("Não há mais vagas"...) para a tela mostrar,
// em vez de o botão parecer não fazer nada.
export async function inscrever(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await usuarioOuLogin();
  const { error } = await supabase.rpc("inscrever_tarefa", {
    p_tarefa: String(formData.get("tarefa")),
  });
  if (error) return { error: mensagemErro(error) };
  revalidatePath("/tarefas");
  return {};
}

export async function cancelarInscricao(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await usuarioOuLogin();
  const { error } = await supabase.rpc("cancelar_inscricao", {
    p_inscricao: String(formData.get("inscricao")),
  });
  if (error) return { error: mensagemErro(error) };
  revalidatePath("/tarefas");
  return {};
}

export async function criarTarefa(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await usuarioOuLogin();
  const vagas = Number(formData.get("vagas"));
  const horas = Number(formData.get("horas"));
  const inicio = String(formData.get("inicio") ?? "");
  if (!Number.isInteger(vagas) || vagas <= 0)
    return { error: "O número de vagas precisa ser maior que zero." };
  if (!Number.isFinite(horas) || horas <= 0 || horas > 24)
    return { error: "A duração precisa ficar entre 1 e 24 horas." };
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(inicio))
    return { error: "Informe o dia e a hora de início." };

  // O campo vem sem fuso: vale o horário de Brasília (UTC-3, sem horário de verão).
  const comeco = new Date(`${inicio}:00-03:00`);
  const fim = new Date(comeco.getTime() + horas * 3_600_000);
  const { error } = await supabase.rpc("criar_tarefa", {
    p_local: String(formData.get("local")),
    p_titulo: String(formData.get("titulo") ?? ""),
    p_vagas: vagas,
    p_inicio: comeco.toISOString(),
    p_fim: fim.toISOString(),
  });
  if (error) return { error: mensagemErro(error) };
  revalidatePath("/tarefas");
  return { message: "Tarefa criada." };
}

export async function fazerCheckin(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await usuarioOuLogin();
  const { data, error } = await supabase.rpc("fazer_checkin", {
    p_codigo: String(formData.get("codigo") ?? ""),
  });
  if (error) return { error: mensagemErro(error) };
  const t = data?.[0];
  return {
    message: t
      ? `Presença registrada em "${t.titulo_tarefa}": ${t.presentes} de ${t.vagas_total}.`
      : "Presença registrada.",
  };
}
