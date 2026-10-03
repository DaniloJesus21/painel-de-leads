-- ============ LEADS ============
create table public.leads (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome               text not null,
  nicho              text not null,
  status             text not null default 'nao_contatado'
                     check (status in ('nao_contatado','contatado','reuniao_marcada','proposta_enviada','fechado','perdido')),
  nome_dono          text,
  telefone           text,
  endereco           text,
  bairro             text,
  cidade             text,
  tem_instagram      boolean not null default false,
  instagram_url      text,
  muitas_avaliacoes  boolean not null default false,
  avaliacoes_qtd     integer check (avaliacoes_qtd >= 0),
  estilo_site        text,
  cores              text,
  observacoes        text,
  valor_proposto     numeric(10,2) check (valor_proposto >= 0),
  valor_fechado      numeric(10,2) check (valor_fechado >= 0),
  valor_mensalidade  numeric(10,2) check (valor_mensalidade >= 0),
  fechado_em         date,
  link_site          text,
  ultimo_contato_em  timestamptz,
  criado_em          timestamptz not null default now(),
  atualizado_em      timestamptz not null default now()
);

-- ============ CONTATOS (histórico) ============
create table public.contatos (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lead_id       uuid not null references public.leads(id) on delete cascade,
  data_contato  timestamptz not null default now(),
  canal         text not null default 'ligacao'
                check (canal in ('ligacao','whatsapp','instagram','email','presencial','outro')),
  resumo        text,
  criado_em     timestamptz not null default now()
);

-- ============ REUNIÕES ============
create table public.reunioes (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lead_id        uuid not null references public.leads(id) on delete cascade,
  data_hora      timestamptz not null,
  formato        text not null default 'presencial' check (formato in ('presencial','online','telefone')),
  local_ou_link  text,
  observacoes    text,
  status         text not null default 'agendada' check (status in ('agendada','realizada','cancelada')),
  criado_em      timestamptz not null default now()
);

-- ============ ÍNDICES ============
create index leads_user_status_idx   on public.leads (user_id, status);
create index leads_user_nicho_idx    on public.leads (user_id, nicho);
create index contatos_lead_idx       on public.contatos (lead_id, data_contato desc);
create index reunioes_lead_idx       on public.reunioes (lead_id);
create index reunioes_data_hora_idx  on public.reunioes (user_id, data_hora);

-- ============ TRIGGERS ============
create or replace function public.set_atualizado_em() returns trigger
language plpgsql as $$
begin
  new.atualizado_em = now();
  return new;
end; $$;

create trigger leads_set_atualizado_em
  before update on public.leads
  for each row execute function public.set_atualizado_em();

-- Novo contato: atualiza último contato e move "nao_contatado" -> "contatado"
create or replace function public.on_contato_inserido() returns trigger
language plpgsql as $$
begin
  update public.leads
     set ultimo_contato_em = greatest(ultimo_contato_em, new.data_contato),
         status = case when status = 'nao_contatado' then 'contatado' else status end
   where id = new.lead_id;
  return new;
end; $$;

create trigger contatos_after_insert
  after insert on public.contatos
  for each row execute function public.on_contato_inserido();

-- Nova reunião agendada: status do lead -> "reuniao_marcada"
create or replace function public.on_reuniao_agendada() returns trigger
language plpgsql as $$
begin
  if new.status = 'agendada' then
    update public.leads
       set status = 'reuniao_marcada'
     where id = new.lead_id
       and status in ('nao_contatado','contatado');
  end if;
  return new;
end; $$;

create trigger reunioes_after_insert
  after insert on public.reunioes
  for each row execute function public.on_reuniao_agendada();

-- ============ RLS ============
alter table public.leads    enable row level security;
alter table public.contatos enable row level security;
alter table public.reunioes enable row level security;

create policy "dono acessa seus leads" on public.leads
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "dono acessa seus contatos" on public.contatos
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "dono acessa suas reunioes" on public.reunioes
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
