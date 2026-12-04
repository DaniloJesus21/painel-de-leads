import type {
  ContatoCanal,
  LeadStatus,
  ReuniaoFormato,
  ReuniaoStatus,
} from "@/types/database";

/** Dias sem novo contato para um lead aparecer em "Leads parados". */
export const DIAS_ALERTA_SEM_RESPOSTA = 5;

/** Janela (em horas) para destacar reuniões como lembrete. */
export const HORAS_LEMBRETE_REUNIAO = 24;

/** Janela (em dias) de reuniões exibida no Início. */
export const DIAS_PROXIMAS_REUNIOES = 7;

export const TIMEZONE = "America/Sao_Paulo";

export const STATUS_ORDEM: LeadStatus[] = [
  "nao_contatado",
  "contatado",
  "reuniao_marcada",
  "proposta_enviada",
  "fechado",
  "perdido",
];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  nao_contatado: "Não contatado",
  contatado: "Contatado",
  reuniao_marcada: "Reunião marcada",
  proposta_enviada: "Proposta enviada",
  fechado: "Fechado",
  perdido: "Perdido",
};

/**
 * Cor base (hex) e cor do texto de cada status — chips com fundo a 12%.
 * O texto precisa de contraste >= 4.5:1 (WCAG AA) sobre esse fundo.
 */
export const STATUS_COR: Record<LeadStatus, { base: string; texto: string }> = {
  nao_contatado: { base: "#64748B", texto: "#475569" },
  contatado: { base: "#3B82F6", texto: "#1D4ED8" },
  reuniao_marcada: { base: "#8B5CF6", texto: "#6D28D9" },
  proposta_enviada: { base: "#F59E0B", texto: "#92400E" },
  fechado: { base: "#10B981", texto: "#047857" },
  perdido: { base: "#EF4444", texto: "#B91C1C" },
};

export const CANAL_LABEL: Record<ContatoCanal, string> = {
  ligacao: "Ligação",
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  email: "E-mail",
  presencial: "Presencial",
  outro: "Outro",
};

export const FORMATO_LABEL: Record<ReuniaoFormato, string> = {
  presencial: "Presencial",
  online: "Online",
  telefone: "Telefone",
};

export const REUNIAO_STATUS_LABEL: Record<ReuniaoStatus, string> = {
  agendada: "Agendada",
  realizada: "Realizada",
  cancelada: "Cancelada",
};

export const NICHOS_SUGERIDOS = [
  "Barbearia",
  "Advocacia",
  "Estética",
  "Gastronomia",
  "Mecânica",
  "Pet & Veterinária",
  "Odontologia",
  "Saúde & Bem-estar",
  "Outros",
];
