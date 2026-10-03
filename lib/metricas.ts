import { STATUS_ORDEM } from "@/lib/config";
import { mesCurto, ymdSP } from "@/lib/format";
import type { LeadFinanceiro } from "@/lib/queries";
import type { LeadStatus } from "@/types/database";

const soma = (xs: (number | null)[]) => xs.reduce<number>((s, x) => s + (x ?? 0), 0);

export interface Metricas {
  prospeccao: {
    salvos: number;
    contatados: number;
    naoContatados: number;
    porStatus: { status: LeadStatus; total: number }[];
  };
  dinheiro: {
    vendido: number;
    vendas: number;
    emAberto: number;
    propostasAbertas: number;
    mensalidades: number;
    porMes: { mes: string; rotulo: string; total: number }[];
  };
}

/** Série dos últimos `n` meses (inclui o mês atual), em YYYY-MM no fuso de SP. */
function ultimosMeses(n: number) {
  const [a, m] = ymdSP().slice(0, 7).split("-").map(Number);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(a, m - 1 - (n - 1 - i), 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

export function calcularMetricas(leads: LeadFinanceiro[]): Metricas {
  const fechados = leads.filter((l) => l.status === "fechado");
  const propostas = leads.filter((l) => l.status === "proposta_enviada");

  const porMesMapa = new Map<string, number>();
  for (const l of fechados) {
    if (!l.fechado_em) continue;
    const k = l.fechado_em.slice(0, 7);
    porMesMapa.set(k, (porMesMapa.get(k) ?? 0) + (l.valor_fechado ?? 0));
  }

  return {
    prospeccao: {
      salvos: leads.length,
      contatados: leads.filter((l) => l.status !== "nao_contatado").length,
      naoContatados: leads.filter((l) => l.status === "nao_contatado").length,
      porStatus: STATUS_ORDEM.map((status) => ({
        status,
        total: leads.filter((l) => l.status === status).length,
      })),
    },
    dinheiro: {
      vendido: soma(fechados.map((l) => l.valor_fechado)),
      vendas: fechados.length,
      emAberto: soma(propostas.map((l) => l.valor_proposto)),
      propostasAbertas: propostas.length,
      mensalidades: soma(fechados.map((l) => l.valor_mensalidade)),
      porMes: ultimosMeses(12).map((mes) => ({
        mes,
        rotulo: mesCurto(mes),
        total: porMesMapa.get(mes) ?? 0,
      })),
    },
  };
}
