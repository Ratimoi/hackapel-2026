import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Cliente Supabase do servidor; quem não está logado vai para /login. */
export async function usuarioOuLogin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return supabase;
}
