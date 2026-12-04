import "server-only";
import { somarDiasYmd, ymdSP } from "@/lib/format";
import { USUARIO_DEMO } from "./sessao";
import type {
  Contato,
  ContatoCanal,
  Lead,
  LeadStatus,
  Reuniao,
  ReuniaoFormato,
  ReuniaoStatus,
} from "@/types/database";

/**
 * Dados fictícios do modo demonstração.
 * As datas são relativas a "agora" para a demo sempre parecer atual.
 */

const USER_ID = USUARIO_DEMO.id;

const id = (prefixo: string, n: number) =>
  `${prefixo}0000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

/** ISO de `dias` atrás (negativo = no futuro), às `hora` no fuso de SP. */
function emDia(dias: number, hora = "10:00") {
  const ymd = somarDiasYmd(ymdSP(), -dias);
  return new Date(`${ymd}T${hora}:00-03:00`).toISOString();
}

/** YYYY-MM-DD de `meses` atrás, num dia fixo do mês. */
function emMes(meses: number, dia: number) {
  const hoje = ymdSP();
  const [a, m] = hoje.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 - meses, dia));
  const ymd = d.toISOString().slice(0, 10);
  return ymd > hoje ? hoje : ymd;
}

type ContatoSpec = [diasAtras: number, canal: ContatoCanal, resumo: string];

type LeadSpec = Partial<Lead> & {
  nome: string;
  nicho: string;
  status: LeadStatus;
  criadoHaDias: number;
  contatos?: ContatoSpec[];
};

const LEADS: LeadSpec[] = [
  // ---------- Não contatados ----------
  {
    nome: "Barbearia Navalha de Ouro",
    nicho: "Barbearia",
    status: "nao_contatado",
    criadoHaDias: 1,
    nome_dono: "Rafael Moura",
    telefone: "(11) 98765-1201",
    bairro: "Vila Madalena",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/navalhadeouro.demo",
    muitas_avaliacoes: true,
    avaliacoes_qtd: 214,
    observacoes: "Muito movimento no sábado. Agenda só por WhatsApp.",
  },
  {
    nome: "Pet Feliz Clínica Veterinária",
    nicho: "Pet & Veterinária",
    status: "nao_contatado",
    criadoHaDias: 2,
    telefone: "(11) 3456-7788",
    bairro: "Moema",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/petfeliz.demo",
    muitas_avaliacoes: false,
    avaliacoes_qtd: 38,
  },
  {
    nome: "Auto Center Pistão",
    nicho: "Mecânica",
    status: "nao_contatado",
    criadoHaDias: 3,
    nome_dono: "Sérgio Almeida",
    telefone: "(19) 99812-3344",
    bairro: "Taquaral",
    cidade: "Campinas",
    tem_instagram: false,
    muitas_avaliacoes: true,
    avaliacoes_qtd: 132,
    observacoes: "Sem site e sem Instagram. Boa oportunidade.",
  },
  {
    nome: "Doce Sabor Confeitaria",
    nicho: "Gastronomia",
    status: "nao_contatado",
    criadoHaDias: 4,
    telefone: "(11) 97777-0021",
    bairro: "Tatuapé",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/docesabor.demo",
    muitas_avaliacoes: false,
  },

  // ---------- Contatados ----------
  {
    nome: "Studio Bella Estética",
    nicho: "Estética",
    status: "contatado",
    criadoHaDias: 12,
    nome_dono: "Camila Ferreira",
    telefone: "(11) 98111-4455",
    endereco: "Rua das Flores, 120",
    bairro: "Pinheiros",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/studiobella.demo",
    muitas_avaliacoes: true,
    avaliacoes_qtd: 96,
    estilo_site: "Elegante, minimalista",
    cores: "Rosé e dourado",
    contatos: [
      [9, "instagram", "Mandei DM apresentando o trabalho."],
      [8, "whatsapp", "Respondeu pedindo exemplos de sites. Enviei o portfólio."],
    ],
  },
  {
    nome: "Odonto Sorriso",
    nicho: "Odontologia",
    status: "contatado",
    criadoHaDias: 20,
    nome_dono: "Dr. Paulo Nogueira",
    telefone: "(11) 3222-1090",
    bairro: "Santana",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/odontosorriso.demo",
    muitas_avaliacoes: true,
    avaliacoes_qtd: 58,
    contatos: [
      [14, "ligacao", "Falei com a recepção, pediram para ligar de novo."],
      [7, "ligacao", "Dr. Paulo achou interessante, vai pensar."],
    ],
  },
  {
    nome: "Cantina da Nonna",
    nicho: "Gastronomia",
    status: "contatado",
    criadoHaDias: 6,
    nome_dono: "Giovanna Rossi",
    telefone: "(11) 99654-2210",
    bairro: "Bixiga",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/cantinadanonna.demo",
    muitas_avaliacoes: true,
    avaliacoes_qtd: 412,
    estilo_site: "Acolhedor, com fotos dos pratos",
    cores: "Vermelho, verde e creme",
    contatos: [[2, "presencial", "Passei no almoço. Quer cardápio online e reservas."]],
  },
  {
    nome: "Equilíbrio Pilates",
    nicho: "Saúde & Bem-estar",
    status: "contatado",
    criadoHaDias: 5,
    telefone: "(11) 98000-3311",
    bairro: "Perdizes",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/equilibriopilates.demo",
    contatos: [[1, "whatsapp", "Primeiro contato. Pediu valores."]],
  },

  // ---------- Reunião marcada ----------
  {
    nome: "Advocacia Lima & Souza",
    nicho: "Advocacia",
    status: "reuniao_marcada",
    criadoHaDias: 15,
    nome_dono: "Dra. Fernanda Lima",
    telefone: "(11) 3030-4545",
    endereco: "Av. Paulista, 1500, sala 82",
    bairro: "Bela Vista",
    cidade: "São Paulo",
    tem_instagram: false,
    muitas_avaliacoes: false,
    avaliacoes_qtd: 12,
    estilo_site: "Sóbrio e institucional",
    cores: "Azul-marinho e cinza",
    contatos: [
      [10, "email", "Enviei apresentação por e-mail."],
      [4, "ligacao", "Topou uma reunião para entender as áreas de atuação."],
    ],
  },
  {
    nome: "Barbearia Dom Bigode",
    nicho: "Barbearia",
    status: "reuniao_marcada",
    criadoHaDias: 9,
    nome_dono: "Lucas Pereira",
    telefone: "(11) 97123-8800",
    bairro: "Mooca",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/dombigode.demo",
    muitas_avaliacoes: true,
    avaliacoes_qtd: 180,
    estilo_site: "Vintage, escuro",
    cores: "Preto, couro e dourado",
    contatos: [[3, "instagram", "Gostou da ideia de agendamento online. Marcamos conversa."]],
  },
  {
    nome: "Vida Plena Nutrição",
    nicho: "Saúde & Bem-estar",
    status: "reuniao_marcada",
    criadoHaDias: 8,
    nome_dono: "Juliana Costa",
    telefone: "(11) 99300-1122",
    bairro: "Vila Mariana",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/vidaplena.demo",
    contatos: [[2, "whatsapp", "Quer site com blog de receitas. Reunião online marcada."]],
  },

  // ---------- Proposta enviada ----------
  {
    nome: "Clínica Renova Estética",
    nicho: "Estética",
    status: "proposta_enviada",
    criadoHaDias: 25,
    nome_dono: "Patrícia Gomes",
    telefone: "(11) 98444-7070",
    bairro: "Jardins",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/renova.demo",
    muitas_avaliacoes: true,
    avaliacoes_qtd: 77,
    estilo_site: "Clean, muito branco",
    cores: "Branco e verde-água",
    valor_proposto: 2800,
    link_site: "https://exemplo.com/prototipo-renova",
    contatos: [
      [18, "instagram", "Primeiro contato pelo direct."],
      [12, "presencial", "Reunião na clínica. Levantei os serviços."],
      [9, "email", "Proposta enviada: site + manutenção mensal."],
    ],
  },
  {
    nome: "Mecânica Irmãos Rocha",
    nicho: "Mecânica",
    status: "proposta_enviada",
    criadoHaDias: 16,
    nome_dono: "Marcos Rocha",
    telefone: "(19) 99700-5566",
    bairro: "Cambuí",
    cidade: "Campinas",
    tem_instagram: false,
    muitas_avaliacoes: true,
    avaliacoes_qtd: 64,
    valor_proposto: 1800,
    contatos: [
      [11, "ligacao", "Conversamos sobre orçamento online."],
      [6, "whatsapp", "Mandei a proposta em PDF."],
    ],
  },
  {
    nome: "Sushi Kazoku",
    nicho: "Gastronomia",
    status: "proposta_enviada",
    criadoHaDias: 7,
    nome_dono: "Kenji Tanaka",
    telefone: "(11) 97555-9090",
    bairro: "Liberdade",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/sushikazoku.demo",
    muitas_avaliacoes: true,
    avaliacoes_qtd: 530,
    estilo_site: "Moderno, fotos grandes",
    cores: "Preto e vermelho",
    valor_proposto: 3500,
    contatos: [
      [5, "presencial", "Reunião no restaurante. Querem delivery integrado."],
      [1, "email", "Proposta enviada com integração ao cardápio."],
    ],
  },

  // ---------- Fechados ----------
  {
    nome: "Barbearia Corte Fino",
    nicho: "Barbearia",
    status: "fechado",
    criadoHaDias: 40,
    nome_dono: "André Santos",
    telefone: "(11) 98222-6060",
    bairro: "Lapa",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/cortefino.demo",
    muitas_avaliacoes: true,
    avaliacoes_qtd: 150,
    valor_proposto: 2000,
    valor_fechado: 1800,
    valor_mensalidade: 120,
    fechado_em: emMes(0, 3),
    link_site: "https://exemplo.com/cortefino",
    contatos: [
      [35, "instagram", "Primeiro contato."],
      [28, "presencial", "Reunião na barbearia."],
      [20, "whatsapp", "Fechou! Desconto à vista."],
    ],
  },
  {
    nome: "Lima Contabilidade & Advocacia",
    nicho: "Advocacia",
    status: "fechado",
    criadoHaDias: 70,
    nome_dono: "Roberto Lima",
    telefone: "(11) 3111-2020",
    bairro: "Centro",
    cidade: "São Paulo",
    valor_proposto: 3200,
    valor_fechado: 3200,
    valor_mensalidade: 180,
    fechado_em: emMes(1, 14),
    link_site: "https://exemplo.com/limacontabil",
    contatos: [
      [65, "email", "Apresentação enviada."],
      [50, "presencial", "Reunião no escritório."],
      [40, "ligacao", "Contrato assinado."],
    ],
  },
  {
    nome: "Pet Shop Amigo Fiel",
    nicho: "Pet & Veterinária",
    status: "fechado",
    criadoHaDias: 100,
    nome_dono: "Cláudia Ramos",
    telefone: "(11) 97000-4433",
    bairro: "Butantã",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/amigofiel.demo",
    valor_proposto: 1500,
    valor_fechado: 1500,
    valor_mensalidade: 90,
    fechado_em: emMes(2, 20),
    contatos: [[80, "whatsapp", "Fechado após duas conversas."]],
  },
  {
    nome: "Sabor Mineiro Restaurante",
    nicho: "Gastronomia",
    status: "fechado",
    criadoHaDias: 150,
    nome_dono: "Dona Márcia",
    telefone: "(31) 98888-1212",
    bairro: "Savassi",
    cidade: "Belo Horizonte",
    tem_instagram: true,
    instagram_url: "https://instagram.com/sabormineiro.demo",
    valor_proposto: 2500,
    valor_fechado: 2400,
    valor_mensalidade: 150,
    fechado_em: emMes(4, 9),
    contatos: [[130, "presencial", "Fechou com cardápio digital."]],
  },
  {
    nome: "Sorriso Kids Odontopediatria",
    nicho: "Odontologia",
    status: "fechado",
    criadoHaDias: 210,
    nome_dono: "Dra. Aline Prado",
    telefone: "(11) 3555-8080",
    bairro: "Ipiranga",
    cidade: "São Paulo",
    valor_proposto: 2800,
    valor_fechado: 2800,
    valor_mensalidade: 150,
    fechado_em: emMes(6, 17),
    contatos: [[190, "ligacao", "Fechado com agendamento online."]],
  },
  {
    nome: "Oficina Turbo Car",
    nicho: "Mecânica",
    status: "fechado",
    criadoHaDias: 300,
    nome_dono: "Wagner Dias",
    telefone: "(19) 99123-0909",
    bairro: "Barão Geraldo",
    cidade: "Campinas",
    valor_proposto: 1600,
    valor_fechado: 1400,
    valor_mensalidade: null,
    fechado_em: emMes(9, 5),
    contatos: [[280, "presencial", "Fechou só o site, sem manutenção."]],
  },
  {
    nome: "Espaço Zen Yoga",
    nicho: "Saúde & Bem-estar",
    status: "fechado",
    criadoHaDias: 360,
    nome_dono: "Marina Alves",
    telefone: "(11) 98666-5050",
    bairro: "Vila Madalena",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/espacozen.demo",
    valor_proposto: 2200,
    valor_fechado: 2000,
    valor_mensalidade: 100,
    fechado_em: emMes(11, 22),
    contatos: [[340, "instagram", "Fechou com página de horários das aulas."]],
  },

  // ---------- Perdidos ----------
  {
    nome: "Hamburgueria Brasa",
    nicho: "Gastronomia",
    status: "perdido",
    criadoHaDias: 45,
    nome_dono: "Diego Martins",
    telefone: "(11) 97444-3030",
    bairro: "Itaim Bibi",
    cidade: "São Paulo",
    tem_instagram: true,
    instagram_url: "https://instagram.com/brasa.demo",
    valor_proposto: 2500,
    observacoes: "Achou caro. Retomar em alguns meses.",
    contatos: [
      [40, "whatsapp", "Interessado."],
      [30, "email", "Proposta enviada."],
      [22, "whatsapp", "Recusou por orçamento."],
    ],
  },
  {
    nome: "Salão Glamour",
    nicho: "Estética",
    status: "perdido",
    criadoHaDias: 30,
    telefone: "(11) 98999-1414",
    bairro: "Santo Amaro",
    cidade: "São Paulo",
    observacoes: "Já fechou com outra agência.",
    contatos: [[25, "ligacao", "Já tem fornecedor."]],
  },
];

type ReuniaoSpec = {
  lead: string;
  quando: string;
  formato: ReuniaoFormato;
  local_ou_link: string | null;
  observacoes: string | null;
  status: ReuniaoStatus;
};

/** Próxima hora cheia daqui a `horas` horas. */
function emHoras(horas: number) {
  const d = new Date(Date.now() + horas * 3_600_000);
  d.setUTCMinutes(0, 0, 0);
  return d.toISOString();
}

const REUNIOES: ReuniaoSpec[] = [
  {
    lead: "Barbearia Dom Bigode",
    quando: emHoras(3),
    formato: "presencial",
    local_ou_link: "Rua da Mooca, 980",
    observacoes: "Levar exemplos de sites com agendamento.",
    status: "agendada",
  },
  {
    lead: "Advocacia Lima & Souza",
    quando: emDia(-1, "10:00"),
    formato: "presencial",
    local_ou_link: "Av. Paulista, 1500, sala 82",
    observacoes: "Levantar áreas de atuação e equipe.",
    status: "agendada",
  },
  {
    lead: "Vida Plena Nutrição",
    quando: emDia(-3, "14:30"),
    formato: "online",
    local_ou_link: "https://meet.google.com/demo-abc-xyz",
    observacoes: null,
    status: "agendada",
  },
  {
    lead: "Cantina da Nonna",
    quando: emDia(-6, "15:00"),
    formato: "presencial",
    local_ou_link: "No restaurante, depois do almoço",
    observacoes: "Mostrar protótipo do cardápio online.",
    status: "agendada",
  },
  {
    lead: "Sushi Kazoku",
    quando: emDia(-12, "11:00"),
    formato: "telefone",
    local_ou_link: null,
    observacoes: "Retorno sobre a proposta.",
    status: "agendada",
  },
  {
    lead: "Clínica Renova Estética",
    quando: emDia(-19, "16:00"),
    formato: "online",
    local_ou_link: "https://meet.google.com/demo-def-uvw",
    observacoes: "Apresentar protótipo final.",
    status: "agendada",
  },
  {
    lead: "Sushi Kazoku",
    quando: emDia(5, "19:00"),
    formato: "presencial",
    local_ou_link: "Rua Galvão Bueno, 300",
    observacoes: null,
    status: "realizada",
  },
  {
    lead: "Odonto Sorriso",
    quando: emDia(3, "09:00"),
    formato: "telefone",
    local_ou_link: null,
    observacoes: "Ainda não confirmei se aconteceu.",
    status: "agendada",
  },
  {
    lead: "Hamburgueria Brasa",
    quando: emDia(9, "17:00"),
    formato: "online",
    local_ou_link: "https://meet.google.com/demo-ghi-rst",
    observacoes: null,
    status: "cancelada",
  },
  {
    lead: "Clínica Renova Estética",
    quando: emDia(12, "10:30"),
    formato: "presencial",
    local_ou_link: "Na clínica",
    observacoes: "Levantamento dos serviços.",
    status: "realizada",
  },
];

export type DadosDemo = {
  leads: Lead[];
  contatos: Contato[];
  reunioes: Reuniao[];
};

export function gerarDadosDemo(): DadosDemo {
  const contatos: Contato[] = [];
  const leads: Lead[] = LEADS.map((spec, i) => {
    const { criadoHaDias, contatos: cs = [], ...campos } = spec;
    const leadId = id("d", i + 1);
    const criado = emDia(criadoHaDias, "09:00");

    let ultimo: string | null = null;
    for (const [dias, canal, resumo] of cs) {
      const data = emDia(dias, "11:00");
      if (!ultimo || data > ultimo) ultimo = data;
      contatos.push({
        id: id("c", contatos.length + 1),
        user_id: USER_ID,
        lead_id: leadId,
        data_contato: data,
        canal,
        resumo,
        criado_em: data,
      });
    }

    return {
      id: leadId,
      user_id: USER_ID,
      nome_dono: null,
      telefone: null,
      endereco: null,
      bairro: null,
      cidade: null,
      tem_instagram: false,
      instagram_url: null,
      muitas_avaliacoes: false,
      avaliacoes_qtd: null,
      estilo_site: null,
      cores: null,
      observacoes: null,
      valor_proposto: null,
      valor_fechado: null,
      valor_mensalidade: null,
      fechado_em: null,
      link_site: null,
      ...campos,
      ultimo_contato_em: ultimo,
      criado_em: criado,
      atualizado_em: ultimo ?? criado,
    };
  });

  const porNome = new Map(leads.map((l) => [l.nome, l.id]));
  const reunioes: Reuniao[] = REUNIOES.map((r, i) => ({
    id: id("e", i + 1),
    user_id: USER_ID,
    lead_id: porNome.get(r.lead)!,
    data_hora: r.quando,
    formato: r.formato,
    local_ou_link: r.local_ou_link,
    observacoes: r.observacoes,
    status: r.status,
    criado_em: emDia(15),
  }));

  return { leads, contatos, reunioes };
}
