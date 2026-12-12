"use server";

import { revalidatePath } from "next/cache";
import { interpretar, MensagemInvalida } from "@/lib/lora/mensagem";
import { getPerfil } from "@/lib/perfil";
import { mensagemErro } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

export type Linha = { mensagem: string; ok: boolean; resultado: string };
export type LoraState = { linhas?: Linha[]; error?: string };

/** Simulador do gateway LoRa (RF-14): cada linha é uma mensagem; tudo entra como simulado. */
export async function enviarMensagens(
  _prev: LoraState,
  formData: FormData,
): Promise<LoraState> {
  const { papel } = await getPerfil();
  if (papel !== "defesa_civil") return { error: "Só a Defesa Civil." };

  const mensagens = String(formData.get("mensagens") ?? "")
    .split("\n")
    .map((m) => m.trim())
    .filter(Boolean);
  if (mensagens.length === 0)
    return { error: "Escreva ao menos uma mensagem." };
  if (mensagens.length > 20)
    return { error: "No máximo 20 mensagens por vez." };

  const supabase = await createClient();
  const linhas: Linha[] = [];
  for (const mensagem of mensagens) {
    try {
      const c = interpretar(mensagem);
      if (c.cmd === "NOVO") {
        const { data, error } = await supabase.rpc("lora_novo", {
          p_tipo: c.tipo,
          p_nome: c.nome,
          p_endereco: c.endereco,
        });
        if (error) throw error;
        linhas.push({
          mensagem,
          ok: true,
          resultado: `Local criado com o código ${data}.`,
        });
      } else if (c.cmd === "NEC") {
        for (const { item, meta } of c.itens) {
          const { error } = await supabase.rpc("lora_necessidade", {
            p_codigo: c.codigo,
            p_item: item,
            p_meta: meta,
            p_urgente: c.urgente,
          });
          if (error) throw error;
        }
        linhas.push({
          mensagem,
          ok: true,
          resultado: `${c.itens.length} pedido(s) criado(s) em ${c.codigo}${c.urgente ? " (urgente)" : ""}.`,
        });
      } else if (c.cmd === "TAREFA") {
        const { error } = await supabase.rpc("lora_tarefa", {
          p_codigo: c.codigo,
          p_titulo: c.titulo,
          p_vagas: c.vagas,
          p_inicio: c.inicio.toISOString(),
        });
        if (error) throw error;
        linhas.push({
          mensagem,
          ok: true,
          resultado: `Tarefa "${c.titulo}" criada em ${c.codigo}.`,
        });
      } else {
        const { data, error } = await supabase.rpc("lora_ok", {
          p_codigo: c.codigo,
          p_item: c.item,
        });
        if (error) throw error;
        linhas.push({
          mensagem,
          ok: true,
          resultado:
            data === 0
              ? "Pedido já estava atendido."
              : `Pedido atendido (${data} unidade(s) registradas).`,
        });
      }
    } catch (e) {
      const texto =
        e instanceof MensagemInvalida
          ? e.message
          : typeof e === "object" && e && "message" in e
            ? mensagemErro(e as { code?: string; message: string })
            : "Algo deu errado.";
      linhas.push({ mensagem, ok: false, resultado: texto });
    }
  }
  revalidatePath("/", "layout");
  return { linhas };
}
