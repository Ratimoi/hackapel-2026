import Link from "next/link";
import { Suspense } from "react";
import { AssistenteDefesa } from "./assistente-defesa";
import { verificarInformante } from "./actions";
import { FormOrigem } from "./origem";
import { BotaoConfirmar } from "@/components/confirmar";
import { VerCpf } from "./ver-cpf";
import {
  alterarStatusLocal,
  alterarStatusNecessidade,
} from "@/app/locais/actions";
import {
  Pagina,
  Pilula,
  Vazio,
  botaoCls,
  botaoSecCls,
  cartaoCls,
} from "@/components/ui";
import { PanoramaIA } from "@/components/panorama-ia";
import { inicialMaiuscula, dataHora } from "@/lib/formato";
import { getPerfil } from "@/lib/perfil";
import { rotuloOrigem, SELO, TIPO_LOCAL, tomOrigem } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

const acaoCls = `${botaoSecCls} min-h-11 px-4 text-[13px]`;

/**
 * Pausar, retomar ou remover. `rotulo` diz a quem se aplica para leitores de
 * tela ("Pausar Cobertores"); com `pergunta`, o primeiro toque só confirma
 * (docs/TEXTOS.md, "Confirmações").
 */
function Acao({
  action,
  id,
  status,
  children,
  rotulo,
  pergunta,
}: {
  action: (f: FormData) => Promise<void>;
  id: string;
  status: string;
  children: string;
  rotulo: string;
  pergunta?: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      {pergunta ? (
        <BotaoConfirmar
          pergunta={pergunta}
          confirmar={children}
          ariaLabel={rotulo}
          className={acaoCls}
        />
      ) : (
        <button aria-label={rotulo} className={acaoCls}>
          {children}
        </button>
      )}
    </form>
  );
}

/** "53999990000" → "(53) 99999-0000"; o que não tiver 10 ou 11 dígitos fica igual. */
function telefone(valor: string) {
  const d = valor.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  if (d.length === 11)
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10)
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return valor;
}

const STATUS_ACAO: Record<string, string> = {
  pausado: "pausado",
  pausada: "pausado",
  ativo: "reativado",
  ativa: "retomado",
  removido: "removido",
  removida: "removido",
};

const ACAO: Record<string, string> = {
  criar_local: "Local criado",
  editar_local: "Local editado",
  lora_novo: "Local criado por LoRa",
  confirmar_comunidade: "Local confirmado pela comunidade",
  remover_foto: "Foto removida",
  criar_necessidade: "Pedido aberto",
  editar_necessidade: "Pedido editado",
  definir_origem: "Origem classificada",
  confirmar_entrega: "Entrega confirmada",
  cancelar_reserva_alheia: "Reserva cancelada pela coordenação",
  entrada_avulsa: "Entrega avulsa registrada",
  confirmar_avulsas: "Entregas avulsas confirmadas",
  criar_tarefa: "Tarefa criada",
  fazer_checkin: "Check-in de voluntário",
  cadastrar_informante: "Cadastro de informante enviado",
  verificar_informante: "Informante verificado",
  ver_cpf: "CPF consultado",
  definir_papel: "Papel de usuário alterado",
  desbloquear_criacao: "Criação de locais liberada",
  excluir_dados: "Dados de informante excluídos",
};

/** Histórico legível: "Pedido pausado: Cobertores · Ginásio Municipal". */
function descreverAcao(
  a: {
    acao: string;
    entidade: string;
    entidade_id: string | null;
    detalhe: unknown;
  },
  nomes: Map<string, string>,
) {
  const para = (a.detalhe as { para?: string } | null)?.para;
  const titulo =
    a.acao === "status_local"
      ? `Local ${STATUS_ACAO[para ?? ""] ?? "alterado"}`
      : a.acao === "status_necessidade"
        ? `Pedido ${STATUS_ACAO[para ?? ""] ?? "alterado"}`
        : (ACAO[a.acao] ?? a.acao.replaceAll("_", " "));
  const alvo = a.entidade_id ? nomes.get(a.entidade_id) : undefined;
  return alvo ? `${titulo}: ${alvo}` : titulo;
}

async function Pendentes() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("listar_informantes_pendentes");
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-bold text-tinta">
        Informantes aguardando verificação
      </h2>
      {!data?.length && <Vazio titulo="Nenhum cadastro pendente." />}
      {data?.map((i) => (
        <article
          key={i.r_user}
          className={`${cartaoCls} flex flex-col gap-3 p-4`}
        >
          <div>
            <p className="font-semibold text-tinta">{i.r_nome}</p>
            <p className="text-sm text-mudo">
              {telefone(i.r_telefone)} · enviado em {dataHora(i.r_criado_em)}
            </p>
          </div>
          <VerCpf user={i.r_user} />
          <div className="grid grid-cols-2 gap-2">
            {(["sim", "nao"] as const).map((v) => (
              <form key={v} action={verificarInformante}>
                <input type="hidden" name="user" value={i.r_user} />
                <input type="hidden" name="aprovar" value={v} />
                <button
                  className={`${v === "sim" ? botaoCls : botaoSecCls} w-full`}
                >
                  {v === "sim" ? "Verificar e liberar" : "Recusar"}
                </button>
              </form>
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}

async function Painel() {
  const { papel } = await getPerfil();
  if (papel !== "defesa_civil")
    return (
      <div className={`${cartaoCls} flex flex-col gap-3 p-5 lg:col-span-2`}>
        <p className="font-semibold text-tinta">Área só para a Defesa Civil</p>
        <p className="text-sm text-texto">
          Sua conta não tem acesso a este painel. Para ajudar, veja o que falta
          nos locais.
        </p>
        <Link href="/" className={botaoCls}>
          Ver o mapa
        </Link>
      </div>
    );

  const supabase = await createClient();
  const [{ data: locais }, { data: auditoria }] = await Promise.all([
    supabase
      .from("locais")
      .select(
        "id, nome, tipo, status, selo, origem, fonte, verificado_em, autor_nome, necessidades(id, item, categoria, meta, entregue, status, origem, fonte, verificado_em)",
      )
      .order("criado_em", { ascending: false }),
    supabase
      .from("auditoria")
      .select("id, acao, entidade, entidade_id, detalhe, em")
      .order("id", { ascending: false })
      .limit(10),
  ]);

  // Nomes para o histórico: local pelo nome, pedido como "item · local".
  const nomes = new Map<string, string>();
  for (const l of locais ?? []) {
    nomes.set(l.id, l.nome);
    for (const n of l.necessidades) nomes.set(n.id, `${n.item} · ${l.nome}`);
  }

  const ultimas = (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-bold text-tinta">
        Últimas ações registradas
      </h2>
      <ul className={`${cartaoCls} flex flex-col gap-1 p-4 text-sm text-texto`}>
        {(auditoria ?? []).map((a) => (
          <li key={a.id}>
            <span className="text-mudo">{dataHora(a.em)}</span> ·{" "}
            {descreverAcao(a, nomes)}
          </li>
        ))}
      </ul>
    </section>
  );

  // No celular tudo fica numa coluna; a partir de lg, verificação e histórico
  // vão para a lateral e os locais ocupam o resto em até duas colunas.
  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
      <AssistenteDefesa />
      <aside className="flex flex-col gap-6 lg:sticky lg:top-[calc(var(--nav-h)+12px)]">
        <Pendentes />
        <div className="hidden lg:block">{ultimas}</div>
      </aside>

      <section className="flex min-w-0 flex-col gap-4">
        <h2 className="text-lg font-bold text-tinta">
          Todos os locais{" "}
          <span className="text-sm font-medium text-mudo">
            ({locais?.length ?? 0})
          </span>
        </h2>
        {!locais?.length && <Vazio titulo="Nenhum local cadastrado." />}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,23rem),1fr))] items-start gap-4 lg:gap-5">
          {(locais ?? []).map((l) => (
            <details
              key={l.id}
              className={`${cartaoCls} min-w-0 p-4 wrap-anywhere sm:p-5`}
            >
              <summary className="cursor-pointer list-none space-y-2 marker:hidden [&::-webkit-details-marker]:hidden">
                <h3 className="text-lg leading-tight font-bold text-tinta">
                  {inicialMaiuscula(l.nome)}
                </h3>
                <p className="text-sm text-mudo">
                  {TIPO_LOCAL[l.tipo]} · por {l.autor_nome ?? "—"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <Pilula tom={l.status === "ativo" ? "verde" : "vermelho"}>
                    {inicialMaiuscula(l.status)}
                  </Pilula>
                  <Pilula>{SELO[l.selo]}</Pilula>
                  {l.origem !== "simulado" && (
                    <Pilula tom={tomOrigem(l)}>{rotuloOrigem(l)}</Pilula>
                  )}
                </div>
              </summary>
              <div className="mt-4 flex flex-col gap-4">
                <div className="border-t border-linha pt-3">
                  <div className="flex flex-wrap gap-2">
                    {l.status === "ativo" ? (
                      <Acao
                        action={alterarStatusLocal}
                        id={l.id}
                        status="pausado"
                        rotulo={`Pausar local ${l.nome}`}
                        pergunta={`Pausar "${l.nome}"? Ele some do mapa público na hora.`}
                      >
                        Pausar local
                      </Acao>
                    ) : (
                      <Acao
                        action={alterarStatusLocal}
                        id={l.id}
                        status="ativo"
                        rotulo={`Reativar local ${l.nome}`}
                      >
                        Reativar local
                      </Acao>
                    )}
                    {l.status !== "removido" && (
                      <Acao
                        action={alterarStatusLocal}
                        id={l.id}
                        status="removido"
                        rotulo={`Remover local ${l.nome}`}
                        pergunta={`Remover "${l.nome}"? Ele sai do mapa público e não volta pela tela.`}
                      >
                        Remover local
                      </Acao>
                    )}
                  </div>
                  <FormOrigem
                    entidade="local"
                    id={l.id}
                    origem={l.origem}
                    fonte={l.fonte}
                  />
                </div>
                <ul className="grid gap-3 empty:hidden">
                  {l.necessidades.map((n) => (
                    <li
                      key={n.id}
                      className="min-w-0 rounded-xl bg-papel p-3.5 text-sm sm:p-4"
                    >
                      <p className="font-semibold text-tinta">
                        {inicialMaiuscula(n.item)}
                      </p>
                      <p className="mt-1 text-sm text-mudo">
                        {n.entregue}/{n.meta} · {n.status}
                        {n.categoria === "medicamento" &&
                          " · medicamento (privado)"}
                      </p>
                      <div className="mt-1.5">
                        {n.origem !== "simulado" && (
                          <Pilula tom={tomOrigem(n)}>{rotuloOrigem(n)}</Pilula>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Acao
                          action={alterarStatusNecessidade}
                          id={n.id}
                          status={n.status === "ativa" ? "pausada" : "ativa"}
                          rotulo={`${n.status === "ativa" ? "Pausar" : "Retomar"} ${n.item}`}
                          pergunta={
                            n.status === "ativa"
                              ? `Pausar "${n.item}"? Ele some da lista pública na hora.`
                              : undefined
                          }
                        >
                          {n.status === "ativa" ? "Pausar" : "Retomar"}
                        </Acao>
                        {n.status !== "removida" && (
                          <Acao
                            action={alterarStatusNecessidade}
                            id={n.id}
                            status="removida"
                            rotulo={`Remover ${n.item}`}
                            pergunta={`Remover "${n.item}"? Ele sai da lista pública e não volta pela tela.`}
                          >
                            Remover
                          </Acao>
                        )}
                      </div>
                      <FormOrigem
                        entidade="necessidade"
                        id={n.id}
                        origem={n.origem}
                        fonte={n.fonte}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>
      </section>

      <div className="lg:hidden">{ultimas}</div>
    </div>
  );
}

export default function DefesaPage() {
  return (
    <Pagina
      titulo="Defesa Civil"
      subtitulo="Pause, edite ou remova qualquer local ou pedido. Tudo fica registrado."
      largura="max-w-7xl"
    >
      <div className="flex flex-wrap gap-2">
        <Link href="/defesa/lora" className={botaoSecCls}>
          Simulador LoRa
        </Link>
        <Link href="/defesa/avulsas" className={botaoSecCls}>
          Entradas avulsas
        </Link>
        <Link href="/defesa/usuarios" className={botaoSecCls}>
          Usuários e papéis
        </Link>
      </div>
      <Suspense
        fallback={
          <div className="h-32 animate-pulse rounded-[16px] bg-white" />
        }
      >
        <PanoramaIA />
      </Suspense>
      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-[16px] bg-white" />
        }
      >
        <Painel />
      </Suspense>
    </Pagina>
  );
}
