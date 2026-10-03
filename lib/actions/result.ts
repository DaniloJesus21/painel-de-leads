import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ActionResult<T = void> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

export const ok = <T = void>(data?: T): ActionResult<T> => ({ ok: true, data });
export const fail = (error: string): ActionResult<never> => ({ ok: false, error });

export function revalidarTudo() {
  revalidatePath("/", "layout");
}

export async function exigirUsuario() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sessão expirada. Entre novamente.");
  return { supabase, user };
}

export function mensagemErro(e: unknown) {
  if (e instanceof Error) return e.message;
  return "Não foi possível concluir a ação.";
}
