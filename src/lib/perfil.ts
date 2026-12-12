import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Papel = "cidadao" | "informante" | "coordenador" | "defesa_civil";

/** Usuário logado e seu papel (uma consulta por requisição). */
export const getPerfil = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, papel: null as Papel | null };

  const { data } = await supabase
    .from("profiles")
    .select("papel")
    .eq("id", user.id)
    .single();
  return { user, papel: (data?.papel ?? "cidadao") as Papel };
});

export function podeCriarLocal(papel: Papel | null) {
  return (
    papel === "informante" ||
    papel === "coordenador" ||
    papel === "defesa_civil"
  );
}
