# Painel de Leads

Um CRM pessoal e enxuto para quem vende **sites para empresas locais** (barbearias, clínicas, restaurantes, oficinas…).
Ele acompanha cada empresa desde o primeiro contato até o fechamento: histórico de conversas, reuniões, propostas, valores fechados e mensalidades.

É um app de **usuário único**: não tem cadastro público, só a sua conta.

**Stack:** Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · Supabase (Postgres + Auth) · Recharts · Zod + React Hook Form · deploy na Vercel

---

## Funcionalidades

### Início
- Resumo do dia: leads contatados, reuniões dos próximos 7 dias e valor das propostas em aberto.
- Reuniões de hoje e dos próximos dias, com destaque para as que acontecem nas próximas 24 h.
- **Leads parados**: leads sem novo contato há 5 dias ou mais, com atalho para registrar contato.

### Leads
- Lista com busca por nome da empresa ou do dono e filtros por **status** e **nicho**. Os filtros ficam na URL, então dá para salvar ou compartilhar a visão.
- Página de cada lead com:
  - **Histórico de contatos** por canal (ligação, WhatsApp, Instagram, e-mail, presencial).
  - **Reuniões** (presencial, online ou telefone).
  - **Para o site:** estilo, cores e link do protótipo.
  - **Contato e localização:** telefone, endereço, bairro, cidade.
  - **Presença online:** Instagram e quantidade de avaliações.
  - **Financeiro:** valor proposto, valor fechado, mensalidade e data de fechamento.
  - Observações livres.

### Funil de status

```
Não contatado → Contatado → Reunião marcada → Proposta enviada → Fechado
                                                              ↘ Perdido
```

Parte do funil anda sozinha, via triggers no banco:
- Ao registrar um contato, o lead passa de *Não contatado* para *Contatado* e a data do último contato é atualizada.
- Ao agendar uma reunião, o lead passa para *Reunião marcada* (se ainda estiver em uma etapa anterior).

### Agenda
- Visão em **calendário mensal** ou em **lista**.
- Reuniões anteriores (últimos 60 dias) para marcar como realizadas ou canceladas.

### Gráficos
- **Prospecção:** total de leads, contatados e distribuição por status.
- **Dinheiro:** total vendido, propostas em aberto, receita recorrente de mensalidades e vendas por mês nos últimos 12 meses.

Datas e horários usam o fuso `America/Sao_Paulo`, e valores são formatados em BRL.

### Modo demonstração
Na tela de login, **Acessar demonstração** abre o painel completo com dados fictícios, sem precisar de conta.
O visitante navega por todas as telas e pode abrir e preencher qualquer formulário. Ao salvar, aparece o aviso *"Modo demonstração: nada foi salvo"* e nada muda.

- A sessão de demonstração é marcada por um cookie httpOnly (`demo`) que dura 2 horas. **Sair da demonstração** apaga o cookie.
- Nesse modo o Supabase não é acessado: as leituras vêm de [`lib/demo/dados.ts`](lib/demo/dados.ts) e as actions validam os dados, mas retornam sem gravar.
- As datas dos dados fictícios são relativas ao dia atual, então a demonstração sempre tem reuniões próximas, leads parados e vendas nos últimos 12 meses.

---

## Como rodar localmente

### Pré-requisitos
- Node.js 18.17 ou superior
- Uma conta no [Supabase](https://supabase.com) (o plano gratuito basta)

### 1. Configurar o Supabase
1. Crie um projeto no Supabase.
2. No **SQL Editor**, rode o conteúdo de [`supabase/schema.sql`](supabase/schema.sql). Ele cria as tabelas, os índices, os triggers e as políticas de RLS.
3. Em **Authentication → Providers → Email**, desative *Allow new users to sign up*.
4. Em **Authentication → Users**, crie a sua conta (e-mail e senha).

### 2. Configurar as variáveis de ambiente

```bash
cp .env.example .env.local
```

Preencha com os dados de **Project Settings → API**:

| Variável | Descrição |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto (`https://xxxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública `anon` |

### 3. Instalar e rodar

```bash
npm install
npm run dev
```

Abra <http://localhost:3000> e entre com a conta criada no passo 1.

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Sobe o build de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | Checagem de tipos do TypeScript |

---

## Deploy na Vercel

1. Importe o repositório na Vercel.
2. Em **Environment Variables**, defina `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Faça o deploy. Não precisa de nenhuma outra configuração.

---

## Estrutura do projeto

```
app/
  (app)/              Rotas autenticadas: Início, Leads, Agenda, Gráficos
  login/              Tela de login
components/
  agenda/             Calendário e diálogos de reunião
  graficos/           Gráficos (Recharts)
  leads/              Formulários, histórico, status, financeiro
  layout/             Navegação, logo, login/logout
  ui/                 Componentes base (botão, diálogo, toast…)
lib/
  actions/            Server Actions (leads, contatos, reuniões, auth, demo)
  demo/               Modo demonstração: dados fictícios e consultas em memória
  supabase/           Clientes Supabase (browser, server, middleware)
  config.ts           Constantes e rótulos do app
  queries.ts          Consultas ao banco
  metricas.ts         Cálculo das métricas dos gráficos
  schemas.ts          Validações com Zod
  format.ts           Datas (fuso de SP) e moeda
supabase/schema.sql   Schema do banco, triggers e RLS
types/database.ts     Tipos que espelham o schema
middleware.ts         Renova a sessão e protege as rotas
```

### Modelo de dados

| Tabela | Conteúdo |
| --- | --- |
| `leads` | Empresa, dono, contato, presença online, preferências do site, valores e status |
| `contatos` | Histórico de interações com cada lead (canal, data, resumo) |
| `reunioes` | Reuniões agendadas, com formato, local ou link e status |

Todas as tabelas têm **Row Level Security**: cada linha pertence a um `user_id`, e só o dono acessa os próprios dados.

---

## Personalização

As regras do negócio ficam em [`lib/config.ts`](lib/config.ts):

| Constante | Padrão | Para que serve |
| --- | --- | --- |
| `DIAS_ALERTA_SEM_RESPOSTA` | `5` | Dias sem contato até o lead aparecer em "Leads parados" |
| `HORAS_LEMBRETE_REUNIAO` | `24` | Janela para destacar reuniões próximas |
| `DIAS_PROXIMAS_REUNIOES` | `7` | Quantos dias de reuniões aparecem no Início |
| `NICHOS_SUGERIDOS` | — | Nichos sugeridos no cadastro de leads |
| `STATUS_LABEL` / `STATUS_COR` | — | Rótulos e cores de cada status |

> Se você mudar o schema em `supabase/schema.sql`, atualize também [`types/database.ts`](types/database.ts).

---

## Observação sobre discos exFAT (Windows)

Os scripts `dev` e `build` carregam [`scripts/fix-exfat.cjs`](scripts/fix-exfat.cjs) antes do Next.
Em discos exFAT no Windows, `fs.readlink` retorna `EISDIR` em vez de `EINVAL` para arquivos comuns, e isso quebra o webpack. O script converte o erro para o comportamento esperado pelo Node e não tem efeito em outros ambientes.
