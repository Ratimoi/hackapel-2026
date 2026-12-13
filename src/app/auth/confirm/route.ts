import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { origemPublica } from "@/lib/origem";
import { createClient } from "@/lib/supabase/server";

const TIPOS: EmailOtpType[] = [
  "email",
  "signup",
  "recovery",
  "invite",
  "email_change",
  "magiclink",
];

// Destino do link de confirmação enviado por e-mail. Usa o token_hash, que não
// depende do navegador onde a conta foi criada (abre no celular, em outro
// navegador, em qualquer lugar).
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = origemPublica(request);
  const tokenHash = searchParams.get("token_hash");
  const tipo = searchParams.get("type") as EmailOtpType | null;

  if (tokenHash && tipo && TIPOS.includes(tipo)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type: tipo,
      token_hash: tokenHash,
    });
    if (!error) return NextResponse.redirect(`${origin}/conta`);
  }

  return NextResponse.redirect(`${origin}/login?erro=link`);
}
