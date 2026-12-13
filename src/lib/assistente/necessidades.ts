import { createClient } from "@/lib/supabase/server";
import { pareceMedicamento } from "@/lib/ia/medicamento";
import type { NecessidadeResumo, TarefaResumo } from "./tipos";

type Linha = {
  item: string;
  categoria?: string | null;
  meta: number;
  entregue: number;
  origem: string;
  urgente?: boolean | null;
  validade?: string | null;
  local: { nome: string; tipo?: string | null; endereco: string | null } | null;
};

const LOGRADOURO =
  /^(r\.|rua|av\.?|avenida|travessa|tv\.|estrada|rodovia|br|pra[çc]a|p[çc]a|beco|alameda|largo|vila|loteamento|condom[íi]nio)(\s|$)/i;

/**
 * Só o bairro do endereço público (mesma regra de `private.bairro_de` no banco).
 * Para alojamento e área em recuperação nada além do bairro vai à IA (DEC-14).
 */
export function bairroDe(
  endereco: string | null | undefined,
): string | undefined {
  let achado: string | undefined;
  for (const bruto of (endereco ?? "").split(/[,;–—-]/)) {
    const seg = bruto.trim();
    if (!seg || /\d/.test(seg)) continue;
    if (
      ["pelotas", "rs", "rio grande do sul", "brasil", "s/n"].includes(
        seg.toLowerCase(),
      )
    )
      continue;
    if (LOGRADOURO.test(seg)) continue;
    achado = seg.replace(/^(bairro|b\.)\s+/i, "");
  }
  return achado;
}

/** Converte linhas do banco no resumo enviado à IA; ignora o que já foi atendido. */
export function resumir(
  linhas: Linha[],
  agora: number = Date.now(),
): NecessidadeResumo[] {
  return (
    linhas
      .filter((l) => l.local && l.meta - l.entregue > 0)
      // Segunda barreira do RF-08, além do filtro na consulta.
      .filter((l) => !pareceMedicamento(l.item, l.categoria))
      .map((l) => ({
        item: l.item,
        falta: l.meta - l.entregue,
        unidade: "unidades",
        local: l.local!.nome,
        tipo: l.local!.tipo ?? undefined,
        // DEC-14: só ponto de coleta tem endereço público. Endereço de área em
        // recuperação ou de alojamento é de quem foi afetado e nunca vai à IA.
        endereco:
          l.local!.tipo === "ponto_coleta"
            ? (l.local!.endereco ?? undefined)
            : undefined,
        bairro: bairroDe(l.local!.endereco),
        simulado: l.origem === "simulado",
        urgente: l.urgente ?? false,
        venceEmHoras: l.validade
          ? Math.max(
              0,
              Math.floor((Date.parse(l.validade) - agora) / 3_600_000),
            )
          : undefined,
        entregue: l.entregue,
        meta: l.meta,
      }))
  );
}

/**
 * Tempo máximo da consulta: com o banco fora, a resposta vem do FAQ dentro dos
 * 10 s do RF-17 em vez de esperar o Supabase desistir.
 */
const TEMPO_MAXIMO_MS = 3_000;

/**
 * Necessidades ativas que a IA usa para responder.
 *
 * Usa o cliente com a sessão do visitante (nunca a service_role), então a RLS já
 * esconde o que não é público. O filtro de medicamento é explícito de propósito:
 * se quem pergunta for da Defesa Civil, a RLS devolveria medicamentos, e eles
 * jamais podem ir para um serviço externo de IA (RF-08).
 */
export async function buscarNecessidadesAtivas(
  limite = 20,
): Promise<NecessidadeResumo[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("necessidades")
    .select(
      "item, categoria, meta, entregue, origem, urgente, validade, local:locais!inner(nome, tipo, endereco)",
    )
    .neq("categoria", "medicamento")
    .eq("status", "ativa")
    .gt("validade", new Date().toISOString())
    .eq("locais.status", "ativo")
    .order("urgente", { ascending: false })
    .order("validade", { ascending: true })
    .limit(limite)
    .abortSignal(AbortSignal.timeout(TEMPO_MAXIMO_MS));
  if (error) throw new Error(`Falha ao ler necessidades: ${error.message}`);
  return resumir(data ?? []);
}

type LinhaTarefa = {
  titulo: string;
  vagas: number;
  inscritas: number;
  inicio: string;
  fim: string;
  origem: string;
  local: { nome: string; endereco: string | null } | null;
};

const HORA = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

/** Tarefas com vaga, no formato enviado à IA. */
export function resumirTarefas(linhas: LinhaTarefa[]): TarefaResumo[] {
  return linhas
    .filter((t) => t.local && t.vagas - t.inscritas > 0)
    .map((t) => ({
      titulo: t.titulo,
      vagasLivres: t.vagas - t.inscritas,
      local: t.local!.nome,
      bairro: bairroDe(t.local!.endereco),
      quando: `${HORA.format(new Date(t.inicio))} até ${HORA.format(new Date(t.fim))}`,
      simulado: t.origem === "simulado",
    }));
}

/** Tarefas de voluntariado abertas (as mesmas que o público vê em "Doar tempo"). */
export async function buscarTarefasAbertas(): Promise<TarefaResumo[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tarefas")
    .select(
      "titulo, vagas, inscritas, inicio, fim, origem, local:locais!inner(nome, endereco)",
    )
    .eq("status", "ativa")
    .gt("fim", new Date().toISOString())
    .eq("locais.status", "ativo")
    .order("inicio", { ascending: true })
    .limit(20)
    .abortSignal(AbortSignal.timeout(TEMPO_MAXIMO_MS));
  if (error) throw new Error(`Falha ao ler tarefas: ${error.message}`);
  return resumirTarefas(data ?? []);
}
