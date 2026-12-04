"use server";

import { deInputLocal } from "@/lib/format";
import {
  reuniaoSchema,
  vazioParaNull,
  type ReuniaoValues,
} from "@/lib/schemas";
import type { ReuniaoStatus } from "@/types/database";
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

export async function agendarReuniao(
  input: ReuniaoValues,
): Promise<ActionResult> {
  const parsed = reuniaoSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const v = parsed.data;
    const { error } = await supabase.from("reunioes").insert({
      lead_id: v.lead_id,
      data_hora: deInputLocal(v.data_hora),
      formato: v.formato,
      local_ou_link: vazioParaNull(v.local_ou_link),
      observacoes: vazioParaNull(v.observacoes),
    });
    if (error) return fail(error.message);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}

/** Remarcar / editar: volta a reunião para "agendada". */
export async function atualizarReuniao(
  id: string,
  input: ReuniaoValues,
): Promise<ActionResult> {
  const parsed = reuniaoSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const v = parsed.data;
    const { error } = await supabase
      .from("reunioes")
      .update({
        data_hora: deInputLocal(v.data_hora),
        formato: v.formato,
        local_ou_link: vazioParaNull(v.local_ou_link),
        observacoes: vazioParaNull(v.observacoes),
        status: "agendada",
      })
      .eq("id", id);
    if (error) return fail(error.message);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}

export async function alterarStatusReuniao(
  id: string,
  status: ReuniaoStatus,
): Promise<ActionResult> {
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const { error } = await supabase
      .from("reunioes")
      .update({ status })
      .eq("id", id);
    if (error) return fail(error.message);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}

export async function excluirReuniao(id: string): Promise<ActionResult> {
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const { error } = await supabase.from("reunioes").delete().eq("id", id);
    if (error) return fail(error.message);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}
