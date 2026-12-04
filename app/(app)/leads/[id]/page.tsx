import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Banknote,
  CalendarClock,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
  History,
  IdCard,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  Star,
  StickyNote,
  CalendarDays,
  Store,
  Camera,
} from "lucide-react";
import { ReuniaoActions } from "@/components/agenda/reuniao-actions";
import { ContatoItem, QuickContato } from "@/components/leads/contato-historico";
import { FinanceiroEditButton } from "@/components/leads/financeiro-dialog";
import { LeadActions } from "@/components/leads/lead-actions";
import { LocalOuLink, ReuniaoItem } from "@/components/leads/reuniao-card";
import { StatusMenu } from "@/components/leads/status-menu";
import { Collapsible } from "@/components/ui/collapsible";
import { EmptyState } from "@/components/ui/empty-state";
import { FORMATO_LABEL } from "@/lib/config";
import {
  formatBRL,
  formatData,
  horaSP,
  rotuloDia,
  tempoRelativo,
} from "@/lib/format";
import { getContatos, getLead, getReunioesDoLead } from "@/lib/queries";
import {
  iniciais,
  linkMaps,
  linkWhatsApp,
  normalizarUrl,
} from "@/lib/utils";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const lead = await getLead(params.id);
  return { title: `${lead?.nome ?? "Lead"} · Painel de Leads` };
}

function Info({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-caption text-secondary">{label}</span>
      <span className="text-body-md text-on-surface">{children}</span>
    </div>
  );
}

const Vazio = () => <span className="text-secondary">Não informado</span>;

function linkInstagram(v: string | null) {
  if (!v) return null;
  const t = v.trim();
  if (t.startsWith("@")) return `https://instagram.com/${t.slice(1)}`;
  return normalizarUrl(t);
}

function Cores({ texto }: { texto: string }) {
  const hexes = Array.from(new Set(texto.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) ?? []));
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span>{texto}</span>
      {hexes.map((h) => (
        <span
          key={h}
          title={h}
          className="h-5 w-5 rounded-full ring-1 ring-outline-variant/60"
          style={{ backgroundColor: h }}
        />
      ))}
    </div>
  );
}

export default async function LeadDetalhePage({
  params,
}: {
  params: { id: string };
}) {
  const lead = await getLead(params.id);
  if (!lead) notFound();

  const [contatos, reunioes] = await Promise.all([
    getContatos(lead.id),
    getReunioesDoLead(lead.id),
  ]);

  const agora = Date.now();
  const proxima = reunioes
    .filter((r) => r.status === "agendada" && new Date(r.data_hora).getTime() >= agora - 3_600_000)
    .sort((a, b) => a.data_hora.localeCompare(b.data_hora))[0];

  const zap = linkWhatsApp(
    lead.telefone,
    `Olá${lead.nome_dono ? ` ${lead.nome_dono.split(" ")[0]}` : ""}, tudo bem? Falo sobre ${lead.nome}.`,
  );
  const maps = linkMaps(lead.endereco, lead.bairro, lead.cidade);
  const insta = linkInstagram(lead.instagram_url);
  const localizacao = [lead.bairro, lead.cidade].filter(Boolean).join(", ");
  const siteUrl = normalizarUrl(lead.link_site);

  const resumoContato = [lead.nome_dono, localizacao].filter(Boolean).join(" · ");
  const resumoPresenca = [
    lead.tem_instagram ? "Instagram" : null,
    lead.muitas_avaliacoes
      ? lead.avaliacoes_qtd != null
        ? `${lead.avaliacoes_qtd} avaliações`
        : "Muitas avaliações"
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex flex-col gap-space-lg pb-space-xl">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-space-sm">
        <nav
          aria-label="Trilha de navegação"
          className="flex min-w-0 items-center gap-space-xs text-label-md text-secondary"
        >
          <Link href="/leads" className="transition-colors hover:text-primary">
            Leads
          </Link>
          <ChevronRight size={14} aria-hidden className="shrink-0 text-outline-variant" />
          <span aria-current="page" className="truncate font-semibold text-on-surface">{lead.nome}</span>
        </nav>
        <span className="flex items-center gap-1 text-caption text-secondary">
          <History size={14} />
          Atualizado {tempoRelativo(lead.atualizado_em)}
        </span>
      </div>

      {/* Cabeçalho */}
      <div className="rounded-xl bg-surface-container-lowest p-space-lg shadow-sm">
        <div className="flex flex-col justify-between gap-space-lg xl:flex-row xl:items-center">
          <div className="flex min-w-0 items-center gap-space-md">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-headline-lg font-semibold text-primary">
              {iniciais(lead.nome)}
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-space-sm">
                <h1 className="min-w-0 break-words text-headline-xl tracking-tight">
                  {lead.nome}
                </h1>
                <StatusMenu
                  grande
                  leadId={lead.id}
                  status={lead.status}
                  valorProposto={lead.valor_proposto}
                  valorFechado={lead.valor_fechado}
                  valorMensalidade={lead.valor_mensalidade}
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-space-sm gap-y-1 text-body-sm text-secondary">
                <span className="flex items-center gap-1 font-medium text-on-surface-variant">
                  <Store size={15} className="text-primary" />
                  {lead.nicho}
                </span>
                {localizacao && (
                  <span className="flex items-center gap-1">
                    <MapPin size={15} />
                    {localizacao}
                  </span>
                )}
                {lead.status === "fechado" && lead.valor_fechado != null ? (
                  <span className="flex items-center gap-1 font-medium text-tertiary">
                    <Banknote size={15} />
                    Vendido por {formatBRL(lead.valor_fechado)}
                  </span>
                ) : lead.valor_proposto != null ? (
                  <span className="flex items-center gap-1 font-medium text-tertiary">
                    <Banknote size={15} />
                    {formatBRL(lead.valor_proposto)} de oportunidade
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          <LeadActions lead={lead} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-gutter lg:grid-cols-12">
        {/* Coluna principal */}
        <div className="flex flex-col gap-space-md lg:col-span-8">
          {proxima && (
            <div className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-space-md shadow-sm">
              <div className="absolute inset-y-0 left-0 w-1.5 bg-primary" />
              <div className="flex flex-col justify-between gap-space-md pl-2 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-start gap-space-md">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary">
                    <CalendarClock size={24} />
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-space-xs">
                      <span className="rounded-full bg-secondary-container px-2 py-0.5 text-label-sm font-semibold text-on-secondary-container">
                        {rotuloDia(proxima.data_hora)}
                      </span>
                      <span className="text-headline-md">
                        {horaSP(proxima.data_hora)} · Reunião{" "}
                        {FORMATO_LABEL[proxima.formato].toLowerCase()}
                      </span>
                    </div>
                    <div className="text-body-sm text-secondary">
                      <LocalOuLink reuniao={proxima} />
                      {proxima.observacoes && (
                        <p>{proxima.observacoes}</p>
                      )}
                    </div>
                  </div>
                </div>
                <ReuniaoActions reuniao={proxima} />
              </div>
            </div>
          )}

          <Collapsible
            defaultOpen
            title="Histórico de contatos"
            subtitle={`${contatos.length} ${contatos.length === 1 ? "interação" : "interações"}${
              lead.ultimo_contato_em
                ? ` · último ${tempoRelativo(lead.ultimo_contato_em)}`
                : ""
            }`}
            icon={<FileText size={18} />}
          >
            <div className="flex flex-col gap-space-lg">
              <QuickContato leadId={lead.id} />
              {contatos.length === 0 ? (
                <EmptyState
                  icon={<MessageCircle size={20} />}
                  title="Nenhum contato registrado"
                  description="Registre o primeiro contato acima. O status muda para “contatado” automaticamente."
                />
              ) : (
                <ol className="relative flex flex-col gap-space-md pl-6 before:absolute before:bottom-3 before:left-2.5 before:top-3 before:w-0.5 before:bg-surface-container-high before:content-['']">
                  {contatos.map((c) => (
                    <ContatoItem key={c.id} contato={c} />
                  ))}
                </ol>
              )}
            </div>
          </Collapsible>

          <Collapsible
            defaultOpen={reunioes.length > 0}
            title="Reuniões"
            subtitle={
              reunioes.length
                ? `${reunioes.length} ${reunioes.length === 1 ? "reunião" : "reuniões"}`
                : "Nenhuma reunião ainda"
            }
            icon={<CalendarDays size={18} />}
          >
            {reunioes.length === 0 ? (
              <EmptyState
                icon={<CalendarDays size={20} />}
                title="Sem reuniões"
                description="Use “Agendar reunião” no topo para marcar uma."
              />
            ) : (
              <ul className="flex flex-col gap-space-sm">
                {reunioes.map((r) => (
                  <ReuniaoItem key={r.id} reuniao={r} />
                ))}
              </ul>
            )}
          </Collapsible>

          <Collapsible
            title="Para o site"
            subtitle="Estilo, cores e link do protótipo"
            icon={<Palette size={18} />}
          >
            <div className="grid grid-cols-1 gap-space-md md:grid-cols-2">
              <Info label="Estilo desejado">
                {lead.estilo_site ? (
                  <span className="whitespace-pre-wrap">{lead.estilo_site}</span>
                ) : (
                  <Vazio />
                )}
              </Info>
              <Info label="Cores preferidas">
                {lead.cores ? <Cores texto={lead.cores} /> : <Vazio />}
              </Info>
              <Info label="Link do site / protótipo">
                {siteUrl ? (
                  <a
                    href={siteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 break-all text-primary hover:underline"
                  >
                    {lead.link_site}
                    <ExternalLink size={14} className="shrink-0" />
                  </a>
                ) : (
                  <Vazio />
                )}
              </Info>
            </div>
          </Collapsible>
        </div>

        {/* Coluna lateral */}
        <div className="flex flex-col gap-space-md lg:col-span-4">
          <Collapsible
            defaultOpen
            title="Contato e localização"
            subtitle={resumoContato || undefined}
            icon={<IdCard size={18} />}
          >
            <div className="flex flex-col gap-space-md">
              <Info label="Proprietário / decisor">
                {lead.nome_dono ?? <Vazio />}
              </Info>
              <Info label="Telefone">
                {lead.telefone ? (
                  <span className="flex flex-wrap items-center gap-2">
                    <a
                      href={`tel:${lead.telefone}`}
                      className="tabular flex items-center gap-1 hover:text-primary"
                    >
                      <Phone size={14} className="text-secondary" />
                      {lead.telefone}
                    </a>
                    {zap && (
                      <a
                        href={zap}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-tertiary-fixed px-2.5 py-1 text-label-sm font-semibold text-tertiary transition-colors hover:bg-tertiary hover:text-on-tertiary"
                      >
                        <MessageCircle size={14} />
                        WhatsApp
                      </a>
                    )}
                  </span>
                ) : (
                  <Vazio />
                )}
              </Info>
              <Info label="Endereço">
                {lead.endereco || localizacao ? (
                  <span className="flex flex-col">
                    {lead.endereco && <span>{lead.endereco}</span>}
                    {localizacao && (
                      <span className="text-body-sm text-secondary">{localizacao}</span>
                    )}
                    {maps && (
                      <a
                        href={maps}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-label-sm text-primary hover:underline"
                      >
                        <MapPin size={14} />
                        Ver no Maps
                      </a>
                    )}
                  </span>
                ) : (
                  <Vazio />
                )}
              </Info>
            </div>
          </Collapsible>

          <Collapsible
            title="Presença online"
            subtitle={resumoPresenca || "Sem Instagram ou avaliações"}
            icon={<Globe size={18} />}
          >
            <div className="flex flex-col gap-space-md">
              <Info label="Instagram">
                {lead.tem_instagram ? (
                  insta ? (
                    <a
                      href={insta}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 break-all text-primary hover:underline"
                    >
                      <Camera size={14} />
                      {lead.instagram_url}
                    </a>
                  ) : (
                    "Tem perfil (link não informado)"
                  )
                ) : (
                  "Sem Instagram"
                )}
              </Info>
              <Info label="Avaliações no Google">
                {lead.muitas_avaliacoes ? (
                  <span className="flex items-center gap-1">
                    <Star size={14} className="text-[#D97706]" />
                    {lead.avaliacoes_qtd != null
                      ? `${lead.avaliacoes_qtd} avaliações`
                      : "Muitas avaliações"}
                  </span>
                ) : (
                  "Poucas avaliações"
                )}
              </Info>
            </div>
          </Collapsible>

          <Collapsible
            defaultOpen
            title="Financeiro"
            subtitle="Proposta, venda e mensalidade"
            icon={<Banknote size={18} />}
            right={<FinanceiroEditButton lead={lead} />}
          >
            <div className="grid grid-cols-2 gap-space-sm">
              <div className="rounded-xl bg-surface-container-low p-space-sm">
                <span className="text-caption text-secondary">Valor proposto</span>
                <p className="tabular text-headline-lg">
                  {lead.valor_proposto != null ? formatBRL(lead.valor_proposto) : "—"}
                </p>
              </div>
              <div className="rounded-xl bg-surface-container-low p-space-sm">
                <span className="text-caption text-secondary">Valor da venda</span>
                <p className="tabular text-headline-lg text-tertiary">
                  {lead.valor_fechado != null ? formatBRL(lead.valor_fechado) : "—"}
                </p>
              </div>
              <div className="rounded-xl bg-surface-container-low p-space-sm">
                <span className="text-caption text-secondary">Mensalidade</span>
                <p className="tabular text-headline-lg">
                  {lead.valor_mensalidade != null ? (
                    <>
                      {formatBRL(lead.valor_mensalidade)}
                      <span className="text-caption font-normal text-secondary">/mês</span>
                    </>
                  ) : (
                    "—"
                  )}
                </p>
              </div>
              <div className="rounded-xl bg-surface-container-low p-space-sm">
                <span className="text-caption text-secondary">Fechado em</span>
                <p className="tabular text-headline-md">{formatData(lead.fechado_em)}</p>
              </div>
            </div>
          </Collapsible>

          <Collapsible
            defaultOpen={!!lead.observacoes}
            title="Observações"
            icon={<StickyNote size={18} />}
          >
            {lead.observacoes ? (
              <p className="whitespace-pre-wrap text-body-md text-on-surface-variant">
                {lead.observacoes}
              </p>
            ) : (
              <Vazio />
            )}
          </Collapsible>
        </div>
      </div>
    </div>
  );
}
