"use server";

import { deInputLocal } from "@/lib/format";
import {
  contatoSchema,
  vazioParaNull,
  type ContatoValues,
} from "@/lib/schemas";
import {
  exigirUsuario,
  isDemo,
  fail,
  mensagemErro,
  ok,
  okDemo,
  revalidarTudo,
  type ActionResult,
} from "./result";

type Client = Awaited<ReturnType<typeof exigirUsuario>>["supabase"];

/** Recalcula o último contato do lead após editar/excluir um registro. */
async function recalcularUltimoContato(supabase: Client, leadId: string) {
  const { data } = await supabase
    .from("contatos")
    .select("data_contato")
    .eq("lead_id", leadId)
    .order("data_contato", { ascending: false })
    .limit(1);
  await supabase
    .from("leads")
    .update({ ultimo_contato_em: data?.[0]?.data_contato ?? null })
    .eq("id", leadId);
}

export async function registrarContato(
  leadId: string,
  input: ContatoValues,
): Promise<ActionResult> {
  const parsed = contatoSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const { error } = await supabase.from("contatos").insert({
      lead_id: leadId,
      data_contato: deInputLocal(parsed.data.data_contato),
      canal: parsed.data.canal,
      resumo: vazioParaNull(parsed.data.resumo),
    });
    if (error) return fail(error.message);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}

export async function atualizarContato(
  id: string,
  leadId: string,
  input: ContatoValues,
): Promise<ActionResult> {
  const parsed = contatoSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const { error } = await supabase
      .from("contatos")
      .update({
        data_contato: deInputLocal(parsed.data.data_contato),
        canal: parsed.data.canal,
        resumo: vazioParaNull(parsed.data.resumo),
      })
      .eq("id", id);
    if (error) return fail(error.message);
    await recalcularUltimoContato(supabase, leadId);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}

export async function excluirContato(
  id: string,
  leadId: string,
): Promise<ActionResult> {
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const { error } = await supabase.from("contatos").delete().eq("id", id);
    if (error) return fail(error.message);
    await recalcularUltimoContato(supabase, leadId);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}
