import { revalidatePath } from "next/cache";
import { isDemo } from "@/lib/demo/sessao";
import { createClient } from "@/lib/supabase/server";

export { isDemo };

export type ActionResult<T = void> =
  | { ok: true; data?: T; demo?: true }
  | { ok: false; error: string };

export const ok = <T = void>(data?: T): ActionResult<T> => ({ ok: true, data });
/** Resultado do modo demonstração: a ação é aceita, mas nada é gravado. */
export const okDemo = (): { ok: true; demo: true } => ({ ok: true, demo: true });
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
