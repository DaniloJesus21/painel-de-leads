import "server-only";
import { DIAS_ALERTA_SEM_RESPOSTA } from "@/lib/config";
import * as demo from "@/lib/demo/consultas";
import { isDemo, USUARIO_DEMO } from "@/lib/demo/sessao";
import { createClient } from "@/lib/supabase/server";
import type {
  Contato,
  Lead,
  LeadStatus,
  Reuniao,
} from "@/types/database";

export type LeadResumo = Pick<Lead, "id" | "nome" | "status" | "nicho">;
export type ReuniaoComLead = Reuniao & {
  leads: Pick<Lead, "id" | "nome" | "nicho"> | null;
};

export async function getUsuario() {
  if (isDemo()) return USUARIO_DEMO;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

function escaparLike(v: string) {
  return v.replace(/[\\%_]/g, (c) => `\\${c}`).replace(/[,()]/g, " ");
}

export async function getLeadsLista(filtros: {
  q?: string;
  status?: string;
  nicho?: string;
}): Promise<LeadResumo[]> {
  if (isDemo()) return demo.getLeadsLista(filtros);
  const supabase = createClient();
  let query = supabase
    .from("leads")
    .select("id, nome, status, nicho")
    .order("criado_em", { ascending: false });

  if (filtros.status) query = query.eq("status", filtros.status as LeadStatus);
  if (filtros.nicho) query = query.eq("nicho", filtros.nicho);
  if (filtros.q?.trim()) {
    const termo = escaparLike(filtros.q.trim());
    query = query.or(`nome.ilike.%${termo}%,nome_dono.ilike.%${termo}%`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getNichos(): Promise<string[]> {
  if (isDemo()) return demo.getNichos();
  const supabase = createClient();
  const { data, error } = await supabase.from("leads").select("nicho");
  if (error) throw new Error(error.message);
  return Array.from(new Set((data ?? []).map((l) => l.nicho))).sort((a, b) =>
    a.localeCompare(b, "pt-BR"),
  );
}

export async function getLeadsOpcoes(): Promise<Pick<Lead, "id" | "nome">[]> {
  if (isDemo()) return demo.getLeadsOpcoes();
  const supabase = createClient();
  const { data, error } = await supabase
    .from("leads")
    .select("id, nome")
    .order("nome");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getLead(id: string): Promise<Lead | null> {
  if (isDemo()) return demo.getLead(id);
  const supabase = createClient();
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) return null;
  return data;
}

export async function getContatos(leadId: string): Promise<Contato[]> {
  if (isDemo()) return demo.getContatos(leadId);
  const supabase = createClient();
  const { data, error } = await supabase
    .from("contatos")
    .select("*")
    .eq("lead_id", leadId)
    .order("data_contato", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getReunioesDoLead(leadId: string): Promise<Reuniao[]> {
  if (isDemo()) return demo.getReunioesDoLead(leadId);
  const supabase = createClient();
  const { data, error } = await supabase
    .from("reunioes")
    .select("*")
    .eq("lead_id", leadId)
    .order("data_hora", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getReunioesPeriodo(
  inicio: Date,
  fim: Date,
  apenasAgendadas = false,
): Promise<ReuniaoComLead[]> {
  if (isDemo()) return demo.getReunioesPeriodo(inicio, fim, apenasAgendadas);
  const supabase = createClient();
  let query = supabase
    .from("reunioes")
    .select("*, leads(id, nome, nicho)")
    .gte("data_hora", inicio.toISOString())
    .lte("data_hora", fim.toISOString())
    .order("data_hora", { ascending: true });
  if (apenasAgendadas) query = query.eq("status", "agendada");
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as ReuniaoComLead[];
}

export type LeadParado = {
  id: string;
  nome: string;
  nicho: string;
  status: LeadStatus;
  dias: number;
};

export async function getLeadsParados(): Promise<LeadParado[]> {
  if (isDemo()) return demo.getLeadsParados();
  const supabase = createClient();
  const corte = new Date(
    Date.now() - DIAS_ALERTA_SEM_RESPOSTA * 86_400_000,
  ).toISOString();

  const { data, error } = await supabase
    .from("leads")
    .select("id, nome, nicho, status, ultimo_contato_em, criado_em")
    .in("status", ["contatado", "proposta_enviada"])
    .or(
      `ultimo_contato_em.lt.${corte},and(ultimo_contato_em.is.null,criado_em.lt.${corte})`,
    );
  if (error) throw new Error(error.message);

  return (data ?? [])
    .map((l) => {
      const ref = new Date(l.ultimo_contato_em ?? l.criado_em).getTime();
      return {
        id: l.id,
        nome: l.nome,
        nicho: l.nicho,
        status: l.status,
        dias: Math.floor((Date.now() - ref) / 86_400_000),
      };
    })
    .sort((a, b) => b.dias - a.dias);
}

export type LeadFinanceiro = Pick<
  Lead,
  | "status"
  | "valor_proposto"
  | "valor_fechado"
  | "valor_mensalidade"
  | "fechado_em"
>;

export async function getLeadsParaGraficos(): Promise<LeadFinanceiro[]> {
  if (isDemo()) return demo.getLeadsParaGraficos();
  const supabase = createClient();
  const { data, error } = await supabase
    .from("leads")
    .select(
      "status, valor_proposto, valor_fechado, valor_mensalidade, fechado_em",
    );
  if (error) throw new Error(error.message);
  return data ?? [];
}
