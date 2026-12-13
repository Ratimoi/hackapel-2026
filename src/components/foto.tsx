"use client";

import { createClient } from "@/lib/supabase/client";
import { Campo, inputCls } from "@/components/ui";

/** Maior lado da foto depois de regravada: o suficiente para ver o lugar. */
const LADO_MAX = 1600;

/**
 * DEC-12: regrava a imagem no navegador antes do envio. Desenhar num canvas e
 * exportar descarta os metadados (GPS, data, modelo do aparelho) e, de quebra,
 * reduz o tamanho. `createImageBitmap` já aplica a rotação do EXIF.
 */
async function regravar(arquivo: File): Promise<Blob> {
  const bitmap = await createImageBitmap(arquivo, {
    imageOrientation: "from-image",
  });
  const escala = Math.min(1, LADO_MAX / Math.max(bitmap.width, bitmap.height));
  const largura = Math.round(bitmap.width * escala);
  const altura = Math.round(bitmap.height * escala);
  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, 0, 0, largura, altura);
  bitmap.close();
  return new Promise((ok, falha) =>
    canvas.toBlob(
      (blob) => (blob ? ok(blob) : falha(new Error("toBlob"))),
      "image/jpeg",
      0.85,
    ),
  );
}

/**
 * Envia a foto direto do navegador para o Storage, na pasta de quem envia (a
 * RLS do bucket exige). O corpo da server action tem limite de 1 MB, por isso
 * o arquivo não passa por ela. Devolve o caminho ou a mensagem de erro.
 */
export async function enviarFoto(
  formData: FormData,
  bucket: "locais-fotos" | "fotos-privadas",
): Promise<{ caminho: string } | { error: string }> {
  const arquivo = formData.get("foto");
  if (!(arquivo instanceof File) || arquivo.size === 0)
    return { error: "A foto é obrigatória." };
  if (!formData.get("foto_ok"))
    return { error: "Confirme que a foto não mostra rostos nem placas." };

  let imagem: Blob;
  try {
    imagem = await regravar(arquivo);
  } catch {
    return { error: "Não foi possível ler esta imagem. Tente outra foto." };
  }
  if (imagem.size > 5 * 1024 * 1024) return { error: "A foto passa de 5 MB." };

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Entre na sua conta." };

  const caminho = `${user.id}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(caminho, imagem, { contentType: "image/jpeg" });
  if (error) return { error: "Não foi possível enviar a foto." };

  formData.delete("foto");
  formData.delete("foto_ok");
  formData.set("foto_path", caminho);
  return { caminho };
}

/** Campo de foto com o aviso e a confirmação da DEC-12. */
export function CampoFoto({ rotulo }: { rotulo: string }) {
  return (
    <div className="flex flex-col gap-2">
      <Campo rotulo={rotulo}>
        <input
          name="foto"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          required
          className={inputCls}
        />
      </Campo>
      <p className="rounded-2xl bg-amarelo-claro px-3.5 py-2.5 text-[13px] leading-snug text-amarelo-escuro">
        Fotografe o lugar e o que falta. Evite rostos e placas de carro.
      </p>
      <label className="flex min-h-11 items-start gap-2.5 text-sm text-texto">
        <input
          name="foto_ok"
          type="checkbox"
          required
          className="mt-0.5 h-5 w-5 shrink-0"
        />
        Confirmo que a foto mostra o lugar e o que falta, sem rostos nem placas
        de carro.
      </label>
      <p className="text-xs text-mudo">
        Antes do envio, a foto é reduzida e perde a localização e os dados do
        aparelho.
      </p>
    </div>
  );
}
