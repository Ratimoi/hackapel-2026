import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4 pt-10">
      <h1 className="text-3xl font-semibold">Pelotas Resiliente</h1>
      <p className="text-zinc-700">
        Para onde ir, o que levar e quanto ainda falta. Veja os pedidos de ajuda
        abertos, reserve o que vai doar e leve o QR até o local.
      </p>
      <Link
        href="/locais"
        className="rounded bg-black px-4 py-3 text-center text-white"
      >
        Ver onde ajudar
      </Link>
    </main>
  );
}
