import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { excluirMeusDados } from "../actions";
import { FormCadastro } from "./form";
import {
  Pagina,
  Pilula,
  botaoCls,
  botaoSecCls,
  cartaoCls,
} from "@/components/ui";
import { getPerfil, podeCriarLocal } from "@/lib/perfil";
import { STATUS_VERIFICACAO } from "@/lib/rotulos";
import { createClient } from "@/lib/supabase/server";

async function Conteudo() {
  const { user, papel } = await getPerfil();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data } = await supabase.rpc("meu_cadastro");
  const cadastro = data?.[0];

  if (cadastro && cadastro.r_verificacao !== "recusado") {
    const verificado = cadastro.r_verificacao === "verificado";
    return (
      <div className={`${cartaoCls} flex flex-col gap-3 p-5`}>
        <Pilula tom={verificado ? "verde" : "laranja"}>
          {STATUS_VERIFICACAO[cadastro.r_verificacao]}
        </Pilula>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-mudo">Nome</dt>
          <dd className="text-tinta">{cadastro.r_nome}</dd>
          <dt className="text-mudo">CPF</dt>
          <dd className="font-mono text-tinta">{cadastro.r_cpf_mascarado}</dd>
          <dt className="text-mudo">Telefone</dt>
          <dd className="text-tinta">{cadastro.r_telefone}</dd>
        </dl>
        {verificado && podeCriarLocal(papel) ? (
          <Link href="/informante/novo" className={botaoCls}>
            Registrar um local
          </Link>
        ) : (
          <p className="text-sm text-mudo">
            A Defesa Civil confere seus dados e libera o acesso. Volte aqui
            depois.
          </p>
        )}
        <form action={excluirMeusDados}>
          <button className={botaoSecCls}>Apagar meus dados</button>
        </form>
        <p className="text-xs text-mudo">
          Quem já criou locais não consegue apagar os dados: a Defesa Civil
          mantém o cadastro até o fim do prazo de retenção.
        </p>
      </div>
    );
  }

  return (
    <div className={`${cartaoCls} p-5`}>
      {cadastro?.r_verificacao === "recusado" && (
        <p className="mb-3 rounded-2xl bg-vermelho-claro px-4 py-3 text-sm font-medium text-vermelho-escuro">
          Seu cadastro anterior foi recusado. Confira os dados e envie de novo.
        </p>
      )}
      <FormCadastro nomeInicial="" />
    </div>
  );
}

export default function CadastroInformantePage() {
  return (
    <Pagina
      titulo="Seja um informante"
      subtitulo="Informantes verificados registram locais de ajuda e dizem o que falta."
    >
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-[22px] bg-white" />
        }
      >
        <Conteudo />
      </Suspense>
    </Pagina>
  );
}
