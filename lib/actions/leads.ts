"use server";

import { redirect } from "next/navigation";
import { STATUS_ORDEM } from "@/lib/config";
import { ymdSP } from "@/lib/format";
import {
  fechamentoSchema,
  financeiroSchema,
  leadFormParaRow,
  leadFormSchema,
  parseValor,
  propostaSchema,
  type FechamentoValues,
  type FinanceiroValues,
  type LeadFormValues,
  type PropostaValues,
} from "@/lib/schemas";
import type { LeadStatus, LeadUpdate } from "@/types/database";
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

export async function criarLead(
  input: LeadFormValues,
): Promise<ActionResult<{ id: string }>> {
  const parsed = leadFormSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const status = STATUS_ORDEM.includes(parsed.data.status as LeadStatus)
      ? (parsed.data.status as LeadStatus)
      : "nao_contatado";
    const { data, error } = await supabase
      .from("leads")
      .insert({ ...leadFormParaRow(parsed.data), status })
      .select("id")
      .single();
    if (error) return fail(error.message);
    revalidarTudo();
    return ok({ id: data.id });
  } catch (e) {
    return fail(mensagemErro(e));
  }
}

export async function atualizarLead(
  id: string,
  input: LeadFormValues,
): Promise<ActionResult> {
  const parsed = leadFormSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const { error } = await supabase
      .from("leads")
      .update(leadFormParaRow(parsed.data))
      .eq("id", id);
    if (error) return fail(error.message);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}

export async function excluirLead(id: string): Promise<ActionResult> {
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const { error } = await supabase.from("leads").delete().eq("id", id);
    if (error) return fail(error.message);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}

/** Excluir a partir do detalhe: apaga e volta para a lista. */
export async function excluirLeadERedirecionar(id: string) {
  const r = await excluirLead(id);
  if (!r.ok || r.demo) return r;
  redirect("/leads");
}

/** Mudança rápida de status (sem dados extras). Para "fechado", use fecharLead. */
export async function alterarStatus(
  id: string,
  status: LeadStatus,
): Promise<ActionResult> {
  if (!STATUS_ORDEM.includes(status)) return fail("Status inválido.");
  if (status === "fechado") return fail("Informe os dados do fechamento.");
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const { error } = await supabase.from("leads").update({ status }).eq("id", id);
    if (error) return fail(error.message);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}

export async function marcarPropostaEnviada(
  id: string,
  input: PropostaValues,
): Promise<ActionResult> {
  const parsed = propostaSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const update: LeadUpdate = { status: "proposta_enviada" };
    const valor = parseValor(parsed.data.valor_proposto);
    if (valor !== null) update.valor_proposto = valor;
    const { error } = await supabase.from("leads").update(update).eq("id", id);
    if (error) return fail(error.message);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}

export async function fecharLead(
  id: string,
  input: FechamentoValues,
): Promise<ActionResult> {
  const parsed = fechamentoSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const { error } = await supabase
      .from("leads")
      .update({
        status: "fechado",
        valor_fechado: parseValor(parsed.data.valor_fechado),
        valor_mensalidade: parseValor(parsed.data.valor_mensalidade),
        fechado_em: parsed.data.fechado_em || ymdSP(),
      })
      .eq("id", id);
    if (error) return fail(error.message);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}

export async function salvarFinanceiro(
  id: string,
  input: FinanceiroValues,
): Promise<ActionResult> {
  const parsed = financeiroSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (isDemo()) return okDemo();
  try {
    const { supabase } = await exigirUsuario();
    const v = parsed.data;
    const { error } = await supabase
      .from("leads")
      .update({
        valor_proposto: parseValor(v.valor_proposto),
        valor_fechado: parseValor(v.valor_fechado),
        valor_mensalidade: parseValor(v.valor_mensalidade),
        fechado_em: v.fechado_em || null,
      })
      .eq("id", id);
    if (error) return fail(error.message);
    revalidarTudo();
    return ok();
  } catch (e) {
    return fail(mensagemErro(e));
  }
}
