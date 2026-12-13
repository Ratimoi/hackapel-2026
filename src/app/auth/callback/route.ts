import { NextResponse, type NextRequest } from "next/server";
import { origemPublica } from "@/lib/origem";
import { createClient } from "@/lib/supabase/server";

// Destino do link de confirmação enviado por e-mail (fluxo PKCE).
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = origemPublica(request);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/conta`);
  }

  return NextResponse.redirect(`${origin}/login?erro=link`);
}
