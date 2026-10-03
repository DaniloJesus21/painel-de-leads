// Tipos gerados a partir de /supabase/schema.sql (fonte da verdade).

export type LeadStatus =
  | "nao_contatado"
  | "contatado"
  | "reuniao_marcada"
  | "proposta_enviada"
  | "fechado"
  | "perdido";

export type ContatoCanal =
  | "ligacao"
  | "whatsapp"
  | "instagram"
  | "email"
  | "presencial"
  | "outro";

export type ReuniaoFormato = "presencial" | "online" | "telefone";
export type ReuniaoStatus = "agendada" | "realizada" | "cancelada";

export type Lead = {
  id: string;
  user_id: string;
  nome: string;
  nicho: string;
  status: LeadStatus;
  nome_dono: string | null;
  telefone: string | null;
  endereco: string | null;
  bairro: string | null;
  cidade: string | null;
  tem_instagram: boolean;
  instagram_url: string | null;
  muitas_avaliacoes: boolean;
  avaliacoes_qtd: number | null;
  estilo_site: string | null;
  cores: string | null;
  observacoes: string | null;
  valor_proposto: number | null;
  valor_fechado: number | null;
  valor_mensalidade: number | null;
  fechado_em: string | null; // date (YYYY-MM-DD)
  link_site: string | null;
  ultimo_contato_em: string | null;
  criado_em: string;
  atualizado_em: string;
}

export type Contato = {
  id: string;
  user_id: string;
  lead_id: string;
  data_contato: string;
  canal: ContatoCanal;
  resumo: string | null;
  criado_em: string;
}

export type Reuniao = {
  id: string;
  user_id: string;
  lead_id: string;
  data_hora: string;
  formato: ReuniaoFormato;
  local_ou_link: string | null;
  observacoes: string | null;
  status: ReuniaoStatus;
  criado_em: string;
}

export type LeadInsert = Partial<
  Omit<Lead, "id" | "user_id" | "criado_em" | "atualizado_em">
> &
  Pick<Lead, "nome" | "nicho">;
export type LeadUpdate = Partial<Omit<Lead, "id" | "user_id">>;

export type ContatoInsert = Partial<
  Omit<Contato, "id" | "user_id" | "criado_em">
> &
  Pick<Contato, "lead_id">;
export type ContatoUpdate = Partial<Omit<Contato, "id" | "user_id" | "lead_id">>;

export type ReuniaoInsert = Partial<
  Omit<Reuniao, "id" | "user_id" | "criado_em">
> &
  Pick<Reuniao, "lead_id" | "data_hora">;
export type ReuniaoUpdate = Partial<Omit<Reuniao, "id" | "user_id" | "lead_id">>;

export interface Database {
  public: {
    Tables: {
      leads: {
        Row: Lead;
        Insert: LeadInsert;
        Update: LeadUpdate;
        Relationships: [];
      };
      contatos: {
        Row: Contato;
        Insert: ContatoInsert;
        Update: ContatoUpdate;
        Relationships: [
          {
            foreignKeyName: "contatos_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
      reunioes: {
        Row: Reuniao;
        Insert: ReuniaoInsert;
        Update: ReuniaoUpdate;
        Relationships: [
          {
            foreignKeyName: "reunioes_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}
