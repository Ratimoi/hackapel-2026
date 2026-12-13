"use client";

import Image from "next/image";
import { useRef } from "react";

const contatos = [
  { nome: "Defesa Civil", numero: "199", simbolo: "defesa-civil-rs" },
  { nome: "Corpo de Bombeiros", numero: "193", simbolo: "bombeiros-rs" },
  { nome: "SAMU", numero: "192", simbolo: "samu" },
  { nome: "Brigada Militar", numero: "190", simbolo: "brigada-militar-rs" },
];

const linkCls = "font-semibold text-azul-escuro underline underline-offset-4";

export function InformacoesGerais() {
  const painel = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        aria-label="Informações gerais"
        aria-haspopup="dialog"
        aria-controls="informacoes-gerais"
        title="Informações gerais"
        onClick={() => painel.current?.showModal()}
        className="flex size-10 items-center justify-center rounded-full text-azul-escuro hover:bg-azul-claro"
      >
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v6m0-10v.1" />
        </svg>
      </button>
      <dialog
        id="informacoes-gerais"
        ref={painel}
        aria-labelledby="titulo-informacoes"
        className="pointer-events-auto fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-sm overflow-y-auto overscroll-contain bg-papel text-tinta shadow-vidro backdrop:bg-black/35"
      >
        <div className="entrada-suave flex flex-col gap-5 p-5">
          <header className="flex items-center justify-between gap-2">
            <h2 id="titulo-informacoes" className="text-xl font-bold">
              Informações gerais
            </h2>
            <form method="dialog">
              <button
                aria-label="Fechar informações gerais"
                className="size-11 rounded-full bg-white text-xl"
              >
                ×
              </button>
            </form>
          </header>
          <section className="rounded-[16px] bg-white p-4">
            <h3 className="text-lg font-semibold">Telefones de emergência</h3>
            <ul className="mt-2 divide-y divide-linha">
              {contatos.map(({ nome, numero, simbolo }) => (
                <li key={numero}>
                  <a
                    href={`tel:${numero}`}
                    className="flex min-h-14 items-center gap-3 text-sm font-medium"
                  >
                    <Image
                      src={`/emergencia/${simbolo}.webp`}
                      alt=""
                      width={48}
                      height={40}
                      className="h-10 w-12 shrink-0 object-contain"
                    />
                    <span className="flex-1">{nome}</span>
                    <span className="text-lg font-bold text-azul-escuro tabular-nums">
                      {numero}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <a
              className={linkCls}
              href="https://www.pelotas.com.br/servicos/cidadao/telefones-uteis"
            >
              Outros telefones de Pelotas
            </a>
          </section>
          <section className="space-y-2 rounded-[16px] bg-white p-4 text-sm">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <svg
                aria-hidden="true"
                className="size-6 shrink-0 text-azul-escuro"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 14.5V5a3 3 0 0 1 6 0v9.5a5 5 0 1 1-6 0Z" />
                <path d="M13 9v9m6-12h2m-2 4h2" />
              </svg>
              Tempo em Pelotas
            </h3>
            <p>
              Os dados locais da Defesa Civil ainda estão pendentes. Consulte os
              avisos e boletins estaduais.
            </p>
            <a
              className={`inline-flex items-center gap-2 ${linkCls}`}
              href="https://www.defesacivil.rs.gov.br/avisos-e-boletins"
            >
              <svg
                aria-hidden="true"
                className="size-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6" />
              </svg>
              Ver boletins da Defesa Civil do RS
            </a>
          </section>
          <section className="space-y-2 px-1 text-sm">
            <h3 className="text-lg font-semibold">Alertas por SMS</h3>
            <p>
              Para receber os alertas da Defesa Civil na sua região, envie o CEP
              por SMS para{" "}
              <a className={linkCls} href="sms:40199">
                40199
              </a>
              .
            </p>
          </section>
        </div>
      </dialog>
    </>
  );
}
