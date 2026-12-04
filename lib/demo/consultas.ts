import "server-only";
import { DIAS_ALERTA_SEM_RESPOSTA } from "@/lib/config";
import type {
  LeadFinanceiro,
  LeadParado,
  LeadResumo,
  ReuniaoComLead,
} from "@/lib/queries";
import type { Contato, Lead, Reuniao } from "@/types/database";
import { gerarDadosDemo } from "./dados";

/** Versões em memória das consultas de lib/queries.ts, sobre os dados fictícios. */

const normalizar = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function getLeadsLista(filtros: {
  q?: string;
  status?: string;
  nicho?: string;
}): LeadResumo[] {
  const termo = filtros.q?.trim() ? normalizar(filtros.q.trim()) : "";
  return gerarDadosDemo()
    .leads.filter((l) => !filtros.status || l.status === filtros.status)
    .filter((l) => !filtros.nicho || l.nicho === filtros.nicho)
    .filter(
      (l) =>
        !termo ||
        normalizar(l.nome).includes(termo) ||
        normalizar(l.nome_dono ?? "").includes(termo),
    )
    .sort((a, b) => b.criado_em.localeCompare(a.criado_em))
    .map(({ id, nome, status, nicho }) => ({ id, nome, status, nicho }));
}

export function getNichos(): string[] {
  return Array.from(new Set(gerarDadosDemo().leads.map((l) => l.nicho))).sort(
    (a, b) => a.localeCompare(b, "pt-BR"),
  );
}

export function getLeadsOpcoes(): Pick<Lead, "id" | "nome">[] {
  return gerarDadosDemo()
    .leads.map(({ id, nome }) => ({ id, nome }))
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

export function getLead(id: string): Lead | null {
  return gerarDadosDemo().leads.find((l) => l.id === id) ?? null;
}

export function getContatos(leadId: string): Contato[] {
  return gerarDadosDemo()
    .contatos.filter((c) => c.lead_id === leadId)
    .sort((a, b) => b.data_contato.localeCompare(a.data_contato));
}

export function getReunioesDoLead(leadId: string): Reuniao[] {
  return gerarDadosDemo()
    .reunioes.filter((r) => r.lead_id === leadId)
    .sort((a, b) => b.data_hora.localeCompare(a.data_hora));
}

export function getReunioesPeriodo(
  inicio: Date,
  fim: Date,
  apenasAgendadas = false,
): ReuniaoComLead[] {
  const { leads, reunioes } = gerarDadosDemo();
  const de = inicio.getTime();
  const ate = fim.getTime();
  return reunioes
    .filter((r) => {
      const t = new Date(r.data_hora).getTime();
      return t >= de && t <= ate;
    })
    .filter((r) => !apenasAgendadas || r.status === "agendada")
    .sort((a, b) => a.data_hora.localeCompare(b.data_hora))
    .map((r) => {
      const l = leads.find((x) => x.id === r.lead_id);
      return { ...r, leads: l ? { id: l.id, nome: l.nome, nicho: l.nicho } : null };
    });
}

export function getLeadsParados(): LeadParado[] {
  const corte = Date.now() - DIAS_ALERTA_SEM_RESPOSTA * 86_400_000;
  return gerarDadosDemo()
    .leads.filter((l) => l.status === "contatado" || l.status === "proposta_enviada")
    .map((l) => ({ l, ref: new Date(l.ultimo_contato_em ?? l.criado_em).getTime() }))
    .filter(({ ref }) => ref < corte)
    .map(({ l, ref }) => ({
      id: l.id,
      nome: l.nome,
      nicho: l.nicho,
      status: l.status,
      dias: Math.floor((Date.now() - ref) / 86_400_000),
    }))
    .sort((a, b) => b.dias - a.dias);
}

export function getLeadsParaGraficos(): LeadFinanceiro[] {
  return gerarDadosDemo().leads.map(
    ({ status, valor_proposto, valor_fechado, valor_mensalidade, fechado_em }) => ({
      status,
      valor_proposto,
      valor_fechado,
      valor_mensalidade,
      fechado_em,
    }),
  );
}
