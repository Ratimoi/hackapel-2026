"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mensagemErro } from "@/lib/rotulos";
import type { FormState } from "@/lib/form";
import { usuarioOuLogin } from "@/lib/supabase/sessao";

// RF-13: chave de idempotência (#99). Reenviar a mesma operação com a mesma chave
// devolve o mesmo resultado, sem reservar nem entregar de novo.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function chaveDe(formData: FormData): string | undefined {
  const chave = String(formData.get("chave") ?? "");
  return UUID.test(chave) ? chave : undefined;
}

export async function reservar(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await usuarioOuLogin();
  const quantidade = Number(formData.get("quantidade"));
  if (!Number.isInteger(quantidade) || quantidade <= 0)
    return { error: "Informe uma quantidade maior que zero." };

  // `p_chave` está no banco desde o #99, mas os tipos gerados ainda não têm o
  // parâmetro: o `as` some quando `database.types.ts` for regenerado.
  const { data, error } = await supabase.rpc("reservar", {
    p_necessidade: String(formData.get("necessidade")),
    p_quantidade: quantidade,
    p_chave: chaveDe(formData),
  } as { p_necessidade: string; p_quantidade: number });
  if (error) return { error: mensagemErro(error) };

  revalidatePath("/locais", "layout");
  const reservaId = data?.[0]?.reserva_id;
  redirect(reservaId ? `/reservas/${reservaId}` : "/reservas");
}

export async function cancelarReserva(formData: FormData) {
  const supabase = await usuarioOuLogin();
  await supabase.rpc("cancelar_reserva", {
    p_reserva: String(formData.get("reserva")),
  });
  revalidatePath("/reservas");
  revalidatePath("/locais", "layout");
  // Quem cancela pela tela da reserva volta para a lista.
  if (formData.get("destino") === "lista") redirect("/reservas");
}

export async function criarNecessidade(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await usuarioOuLogin();
  const horas = Number(formData.get("horas"));
  const meta = Number(formData.get("meta"));
  if (!Number.isInteger(meta) || meta <= 0)
    return { error: "A meta precisa ser maior que zero." };
  if (!Number.isFinite(horas) || horas <= 0)
    return { error: "Informe por quantas horas o pedido vale." };

  const { error } = await supabase.rpc("criar_necessidade", {
    p_local: String(formData.get("local")),
    p_item: String(formData.get("item") ?? ""),
    p_categoria: formData.get("medicamento") ? "medicamento" : "geral",
    p_meta: meta,
    p_validade: new Date(Date.now() + horas * 3600_000).toISOString(),
  });
  if (error) return { error: mensagemErro(error) };

  revalidatePath("/locais", "layout");
  return { message: "Necessidade aberta." };
}

// RF-07: a Defesa Civil edita nome, endereço e selo do local (DEC-11). Campo
// vazio mantém o valor atual. O banco reduz de novo o endereço público de
// alojamento e área em recuperação (DEC-14).
export async function editarLocal(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await usuarioOuLogin();
  const selo = String(formData.get("selo") ?? "");
  const { error } = await supabase.rpc("editar_local", {
    p_id: String(formData.get("id")),
    p_nome: String(formData.get("nome") ?? ""),
    p_endereco: String(formData.get("endereco") ?? ""),
    p_selo: selo || (null as unknown as string),
  });
  if (error) return { error: mensagemErro(error) };

  revalidatePath("/locais", "layout");
  revalidatePath("/defesa");
  return { message: "Local atualizado." };
}

// RF-07: Defesa Civil e coordenação editam item, meta e validade do pedido.
// Horas em branco mantém a validade atual.
export async function editarNecessidade(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await usuarioOuLogin();
  const meta = Number(formData.get("meta"));
  const horasTxt = String(formData.get("horas") ?? "").trim();
  const horas = Number(horasTxt);
  if (!Number.isInteger(meta) || meta <= 0)
    return { error: "A meta precisa ser maior que zero." };
  if (horasTxt && (!Number.isFinite(horas) || horas <= 0))
    return { error: "Informe por quantas horas o pedido vale." };

  const { error } = await supabase.rpc("editar_necessidade", {
    p_id: String(formData.get("id")),
    p_item: String(formData.get("item") ?? ""),
    p_meta: meta,
    p_validade: horasTxt
      ? new Date(Date.now() + horas * 3600_000).toISOString()
      : (null as unknown as string),
  });
  if (error) return { error: mensagemErro(error) };

  revalidatePath("/locais", "layout");
  revalidatePath("/defesa");
  return { message: "Pedido atualizado." };
}

export async function alterarStatusNecessidade(formData: FormData) {
  const supabase = await usuarioOuLogin();
  await supabase.rpc("alterar_status_necessidade", {
    p_id: String(formData.get("id")),
    p_status: String(formData.get("status")),
  });
  revalidatePath("/locais", "layout");
  revalidatePath("/defesa");
}

type Supabase = Awaited<ReturnType<typeof usuarioOuLogin>>;

/**
 * DEC-12: o banco tira a foto do local e põe o arquivo numa fila, porque o
 * Postgres não apaga do Storage. Com a sessão da Defesa Civil, o app apaga
 * pela API do Storage e confirma no banco. Falha aqui não desfaz a remoção:
 * o arquivo fica na fila para a próxima vez.
 */
async function apagarFotosDaFila(supabase: Supabase) {
  const { data } = await supabase.rpc("fotos_a_apagar");
  if (!data?.length) return;
  const apagadas: string[] = [];
  for (const bucket of ["locais-fotos", "fotos-privadas"]) {
    const caminhos = data
      .filter((f) => f.r_bucket === bucket)
      .map((f) => f.r_caminho);
    if (!caminhos.length) continue;
    const { error } = await supabase.storage.from(bucket).remove(caminhos);
    if (!error) apagadas.push(...caminhos);
  }
  if (apagadas.length)
    await supabase.rpc("fotos_apagadas", { p_caminhos: apagadas });
}

/** DEC-12: a Defesa Civil remove a foto de qualquer local, com motivo. */
export async function removerFoto(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await usuarioOuLogin();
  const { error } = await supabase.rpc("remover_foto_local", {
    p_local: String(formData.get("local")),
    p_motivo: String(formData.get("motivo") ?? ""),
  });
  if (error) return { error: mensagemErro(error) };
  await apagarFotosDaFila(supabase);

  revalidatePath("/locais", "layout");
  revalidatePath("/defesa");
  return { message: "Foto removida." };
}

export async function alterarStatusLocal(formData: FormData) {
  const supabase = await usuarioOuLogin();
  const status = String(formData.get("status"));
  const { error } = await supabase.rpc("alterar_status_local", {
    p_id: String(formData.get("id")),
    p_status: status,
  });
  // Remover o local também apaga a foto (DEC-12).
  if (!error && status === "removido") await apagarFotosDaFila(supabase);
  revalidatePath("/locais", "layout");
  revalidatePath("/defesa");
}

export async function confirmarEntrega(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await usuarioOuLogin();
  const codigo = String(formData.get("codigo") ?? "").trim();
  if (!/^\d{6}$/.test(codigo)) return { error: "O código tem 6 dígitos." };

  // Ver o comentário em `reservar` sobre o `as`.
  const { data, error } = await supabase.rpc("confirmar_entrega", {
    p_codigo: codigo,
    p_chave: chaveDe(formData),
  } as { p_codigo: string });
  if (error) return { error: mensagemErro(error) };

  revalidatePath("/locais", "layout");
  const r = data?.[0];
  return {
    message: r
      ? `Entrega confirmada: ${r.qtd_confirmada} × ${r.item_nome} (${r.total_entregue}/${r.total_meta}).`
      : "Entrega confirmada.",
  };
}

export async function criarLocal(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await usuarioOuLogin();
  const num = (k: string) => {
    const v = String(formData.get(k) ?? "");
    return v === "" ? null : Number(v);
  };
  const { data, error } = await supabase.rpc("criar_local", {
    p_tipo: String(formData.get("tipo")),
    p_nome: String(formData.get("nome") ?? ""),
    p_endereco: (String(formData.get("endereco") ?? "").trim() ||
      null) as string,
    p_lat: num("lat") as number,
    p_lng: num("lng") as number,
    p_foto_path: String(formData.get("foto_path") ?? ""),
  });
  if (error) return { error: mensagemErro(error) };

  revalidatePath("/locais", "layout");
  redirect(`/locais/${data}`);
}

/**
 * RF-11 / DEC-11: informante ou coordenador, no local, confirma com foto.
 * Todas as regras (papel, autor, 300 m, foto na própria pasta) ficam na RPC.
 */
export async function confirmarComunidade(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const supabase = await usuarioOuLogin();
  const local = String(formData.get("local"));
  const lat = Number(formData.get("lat"));
  const lng = Number(formData.get("lng"));
  if (!Number.isFinite(lat) || !Number.isFinite(lng))
    return {
      error:
        "Precisamos da sua localização para confirmar que você está no local.",
    };

  const { data, error } = await supabase.rpc("confirmar_local_comunidade", {
    p_local: local,
    p_lat: lat,
    p_lng: lng,
    p_foto_path: String(formData.get("foto_path") ?? ""),
  });
  if (error) return { error: mensagemErro(error) };

  revalidatePath(`/locais/${local}`);
  revalidatePath("/locais", "layout");
  return {
    message:
      data === "comunidade"
        ? "Obrigado! O local agora aparece como Confirmado pela comunidade."
        : "Este local já estava confirmado.",
  };
}
