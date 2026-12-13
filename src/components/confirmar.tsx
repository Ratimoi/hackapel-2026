"use client";

import { useState } from "react";

/**
 * Botão de ação destrutiva com confirmação (docs/TEXTOS.md, "Confirmações").
 * Fica dentro do <form> da ação: o primeiro toque só pergunta; o botão de
 * confirmar é o que envia o formulário.
 */
export function BotaoConfirmar({
  pergunta,
  confirmar,
  rotulo,
  className,
  classeConfirmar,
  ariaLabel,
}: {
  pergunta: string;
  /** Texto do botão que envia (ex.: "Cancelar reserva"). */
  confirmar: string;
  /** Texto do primeiro botão; por padrão igual a `confirmar`. */
  rotulo?: string;
  className: string;
  classeConfirmar?: string;
  ariaLabel?: string;
}) {
  const [aberto, setAberto] = useState(false);
  if (!aberto)
    return (
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={() => setAberto(true)}
        className={className}
      >
        {rotulo ?? confirmar}
      </button>
    );
  return (
    <div
      role="group"
      aria-label={pergunta}
      className="entrada-suave flex w-full flex-col gap-2 rounded-2xl bg-papel p-3"
    >
      <p className="text-sm font-semibold text-tinta">{pergunta}</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          autoFocus
          className={classeConfirmar ?? className}
        >
          {confirmar}
        </button>
        <button
          type="button"
          onClick={() => setAberto(false)}
          className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-azul"
        >
          Voltar
        </button>
      </div>
    </div>
  );
}
