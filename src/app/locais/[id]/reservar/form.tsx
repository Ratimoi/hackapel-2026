"use client";

import { inicialMaiuscula } from "@/lib/formato";
import { useActionState, useRef, useState } from "react";
import { reservar } from "../../actions";
import { AvisoConexao } from "@/components/aviso-conexao";
import type { FormState } from "@/lib/form";

const inicial: FormState = {};

export function FormReservarItem({
  necessidade,
  saldo,
  entregarAte,
}: {
  necessidade: string;
  saldo: number;
  entregarAte: string;
}) {
  // RF-13: uma chave por reserva, criada no primeiro envio e repetida nas
  // tentativas seguintes. Se a conexão cair e a pessoa tocar de novo, o banco
  // devolve a mesma reserva em vez de criar outra.
  const chave = useRef<string | null>(null);
  const [state, action, pending] = useActionState(
    (prev: FormState, formData: FormData) => {
      chave.current ??= crypto.randomUUID();
      formData.set("chave", chave.current);
      return reservar(prev, formData);
    },
    inicial,
  );
  const [qtd, setQtd] = useState(Math.min(1, saldo));
  const passo =
    "flex h-12 w-12 items-center justify-center rounded-full bg-papel text-2xl font-medium disabled:opacity-40";

  return (
    <form action={action} className="flex flex-col gap-3.5">
      <input type="hidden" name="necessidade" value={necessidade} />
      <input type="hidden" name="quantidade" value={qtd} />

      <div className="flex items-center justify-between rounded-[18px] border-[1.5px] border-black/15 bg-white p-1.5">
        <button
          type="button"
          aria-label="Diminuir quantidade"
          disabled={qtd <= 1}
          onClick={() => setQtd((q) => Math.max(1, q - 1))}
          className={passo}
        >
          −
        </button>
        <span
          aria-live="polite"
          className="text-[30px] font-bold"
          aria-label={`${qtd} unidades`}
        >
          {qtd}
        </span>
        <button
          type="button"
          aria-label="Aumentar quantidade"
          disabled={qtd >= saldo}
          onClick={() => setQtd((q) => Math.min(saldo, q + 1))}
          className={passo}
        >
          +
        </button>
      </div>
      <p className="text-[11.5px] leading-snug text-mudo">
        Você pode reservar até <b>{saldo}</b> agora.
      </p>

      <dl className="flex flex-col gap-1.5 rounded-[22px] border border-linha px-3.5 py-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-mudo">Você leva</dt>
          <dd className="font-bold">{qtd}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-mudo">Saldo depois da sua reserva</dt>
          <dd className="font-bold">{saldo - qtd}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-mudo">Entregar até</dt>
          <dd className="text-right font-bold">
            {inicialMaiuscula(entregarAte)}
            <span className="block text-[11px] font-normal text-mudo">
              A reserva vale 2 h
            </span>
          </dd>
        </div>
      </dl>

      <AvisoConexao />

      {state.error && (
        <p role="alert" className="text-sm text-vermelho-escuro">
          {state.error}
        </p>
      )}

      <button
        disabled={pending || saldo <= 0}
        className="flex min-h-12 w-full items-center justify-center rounded-full bg-azul px-5 text-[14.5px] font-semibold text-white hover:bg-azul-escuro disabled:opacity-50"
      >
        {pending ? "Reservando…" : `Reservar ${qtd} e gerar QR`}
      </button>
      <p className="text-center text-[11.5px] text-mudo">
        Se não puder levar, cancele para liberar a vaga a outra pessoa.
      </p>
    </form>
  );
}
