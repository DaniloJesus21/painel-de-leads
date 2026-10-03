import { z } from "zod";
import { STATUS_ORDEM } from "@/lib/config";
import type { LeadInsert } from "@/types/database";

/* ---------- helpers ---------- */

/** Aceita "1.234,56", "1234,56", "1234.56", "R$ 1.234,56". Vazio => null. NaN => inválido. */
export function parseValor(valor: string | null | undefined): number | null {
  if (valor == null) return null;
  let t = valor.replace(/R\$|\s/g, "");
  if (t === "") return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  const n = Number(t);
  if (!Number.isFinite(n) || n < 0) return NaN;
  return Math.round(n * 100) / 100;
}

export function vazioParaNull(v: string | null | undefined) {
  const t = v?.trim();
  return t ? t : null;
}

const valorOpcional = z
  .string()
  .refine((v) => Number.isNaN(parseValor(v)) === false, "Valor inválido");

const valorObrigatorio = z
  .string()
  .refine(
    (v) => parseValor(v) !== null && !Number.isNaN(parseValor(v)),
    "Informe um valor válido",
  );

const dataYmd = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida");
const dataHora = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Informe data e hora");

/* ---------- lead ---------- */

export const statusEnum = z.enum(STATUS_ORDEM as [string, ...string[]]);

export const leadFormSchema = z.object({
  nome: z.string().trim().min(1, "Informe o nome da empresa"),
  nicho: z.string().trim().min(1, "Informe o nicho"),
  status: z.string(),
  nome_dono: z.string(),
  telefone: z.string(),
  endereco: z.string(),
  bairro: z.string(),
  cidade: z.string(),
  tem_instagram: z.boolean(),
  instagram_url: z.string(),
  muitas_avaliacoes: z.boolean(),
  avaliacoes_qtd: z
    .string()
    .refine((v) => v.trim() === "" || /^\d+$/.test(v.trim()), "Número inválido"),
  estilo_site: z.string(),
  cores: z.string(),
  link_site: z.string(),
  observacoes: z.string(),
});
export type LeadFormValues = z.infer<typeof leadFormSchema>;

export const leadFormVazio: LeadFormValues = {
  nome: "",
  nicho: "",
  status: "nao_contatado",
  nome_dono: "",
  telefone: "",
  endereco: "",
  bairro: "",
  cidade: "",
  tem_instagram: false,
  instagram_url: "",
  muitas_avaliacoes: false,
  avaliacoes_qtd: "",
  estilo_site: "",
  cores: "",
  link_site: "",
  observacoes: "",
};

export function leadFormParaRow(v: LeadFormValues) {
  const qtd = v.avaliacoes_qtd.trim();
  return {
    nome: v.nome.trim(),
    nicho: v.nicho.trim(),
    nome_dono: vazioParaNull(v.nome_dono),
    telefone: vazioParaNull(v.telefone),
    endereco: vazioParaNull(v.endereco),
    bairro: vazioParaNull(v.bairro),
    cidade: vazioParaNull(v.cidade),
    tem_instagram: v.tem_instagram,
    instagram_url: v.tem_instagram ? vazioParaNull(v.instagram_url) : null,
    muitas_avaliacoes: v.muitas_avaliacoes,
    avaliacoes_qtd: qtd === "" ? null : Number(qtd),
    estilo_site: vazioParaNull(v.estilo_site),
    cores: vazioParaNull(v.cores),
    link_site: vazioParaNull(v.link_site),
    observacoes: vazioParaNull(v.observacoes),
  } satisfies Partial<LeadInsert>;
}

/* ---------- status / financeiro ---------- */

export const fechamentoSchema = z.object({
  valor_fechado: valorObrigatorio,
  valor_mensalidade: valorOpcional,
  fechado_em: dataYmd,
});
export type FechamentoValues = z.infer<typeof fechamentoSchema>;

export const propostaSchema = z.object({
  valor_proposto: valorOpcional,
});
export type PropostaValues = z.infer<typeof propostaSchema>;

export const financeiroSchema = z.object({
  valor_proposto: valorOpcional,
  valor_fechado: valorOpcional,
  valor_mensalidade: valorOpcional,
  fechado_em: z.string().refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Data inválida"),
});
export type FinanceiroValues = z.infer<typeof financeiroSchema>;

/* ---------- contato ---------- */

export const contatoSchema = z.object({
  data_contato: dataHora,
  canal: z.enum(["ligacao", "whatsapp", "instagram", "email", "presencial", "outro"]),
  resumo: z.string(),
});
export type ContatoValues = z.infer<typeof contatoSchema>;

/* ---------- reunião ---------- */

export const reuniaoSchema = z.object({
  lead_id: z.string().uuid("Selecione o lead"),
  data_hora: dataHora,
  formato: z.enum(["presencial", "online", "telefone"]),
  local_ou_link: z.string(),
  observacoes: z.string(),
});
export type ReuniaoValues = z.infer<typeof reuniaoSchema>;
