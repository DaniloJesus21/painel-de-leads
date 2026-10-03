import Link from "next/link";
import {
  AlertTriangle,
  CalendarCheck,
  CalendarDays,
  MessageSquarePlus,
  Send,
  Wallet,
} from "lucide-react";
import { ReuniaoLinha } from "@/components/agenda/reuniao-linha";
import { RegistrarContatoButton } from "@/components/leads/contato-dialog";
import { NovoLeadButton } from "@/components/leads/novo-lead-button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusChip } from "@/components/ui/status-chip";
import {
  DIAS_ALERTA_SEM_RESPOSTA,
  DIAS_PROXIMAS_REUNIOES,
  HORAS_LEMBRETE_REUNIAO,
} from "@/lib/config";
import {
  fimDoDiaSP,
  formatBRL,
  formatDataExtenso,
  inicioDoDiaSP,
  rotuloDia,
  somarDiasYmd,
  ymdSP,
} from "@/lib/format";
import {
  getLeadsParaGraficos,
  getLeadsParados,
  getReunioesPeriodo,
  type ReuniaoComLead,
} from "@/lib/queries";
import { cn } from "@/lib/utils";

export default async function InicioPage() {
  const hoje = ymdSP();
  const [reunioes, parados, leads] = await Promise.all([
    getReunioesPeriodo(
      inicioDoDiaSP(hoje),
      fimDoDiaSP(somarDiasYmd(hoje, DIAS_PROXIMAS_REUNIOES)),
      true,
    ),
    getLeadsParados(),
    getLeadsParaGraficos(),
  ]);

  const agora = Date.now();
  const limiteLembrete = agora + HORAS_LEMBRETE_REUNIAO * 3_600_000;
  const emBreve = (r: ReuniaoComLead) => {
    const t = new Date(r.data_hora).getTime();
    return t >= agora && t <= limiteLembrete;
  };

  const doDia = reunioes.filter((r) => ymdSP(r.data_hora) === hoje);
  const proximas = reunioes.filter((r) => ymdSP(r.data_hora) !== hoje);

  const porDia = new Map<string, ReuniaoComLead[]>();
  for (const r of proximas) {
    const k = ymdSP(r.data_hora);
    porDia.set(k, [...(porDia.get(k) ?? []), r]);
  }

  const contatados = leads.filter((l) => l.status !== "nao_contatado").length;
  const emAberto = leads
    .filter((l) => l.status === "proposta_enviada")
    .reduce((s, l) => s + (l.valor_proposto ?? 0), 0);
  const propostasAbertas = leads.filter((l) => l.status === "proposta_enviada").length;

  const metricas = [
    {
      label: "Contatados",
      valor: String(contatados),
      detalhe: `de ${leads.length} leads salvos`,
      icon: Send,
    },
    {
      label: `Reuniões (${DIAS_PROXIMAS_REUNIOES} dias)`,
      valor: String(reunioes.length),
      detalhe: doDia.length ? `${doDia.length} hoje` : "nenhuma hoje",
      icon: CalendarDays,
    },
    {
      label: "Propostas em aberto",
      valor: formatBRL(emAberto),
      detalhe: `${propostasAbertas} ${propostasAbertas === 1 ? "ativa" : "ativas"}`,
      icon: Wallet,
    },
  ];

  return (
    <div className="flex flex-col gap-space-lg pb-space-xl">
      <div className="flex flex-col justify-between gap-space-md pb-space-xs pt-space-md md:flex-row md:items-center">
        <div className="min-w-0">
          <h1 className="text-headline-xl tracking-tight">Olá! 👋</h1>
          <p className="mt-1 text-body-md text-secondary">{formatDataExtenso()}</p>
        </div>
        <NovoLeadButton className="self-start md:self-auto" />
      </div>

      <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
        {metricas.map(({ label, valor, detalhe, icon: Icon }) => (
          <div
            key={label}
            className="flex flex-col gap-space-sm rounded-xl bg-surface-container-lowest p-space-md shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-label-sm uppercase tracking-wider text-secondary">
                {label}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-low text-primary">
                <Icon size={18} />
              </span>
            </div>
            <div className="flex items-baseline gap-space-sm">
              <span className="tabular text-headline-xl">{valor}</span>
              <span className="text-label-sm text-secondary">{detalhe}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-space-xl xl:grid-cols-12">
        {/* Reuniões */}
        <section className="flex flex-col gap-space-md xl:col-span-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-space-sm">
              <h2 className="text-headline-lg">Reuniões agendadas</h2>
              <span className="rounded-full bg-primary-fixed px-2.5 py-0.5 text-label-sm font-semibold text-primary">
                {reunioes.length}
              </span>
            </div>
            <Link href="/agenda" className="text-label-sm text-primary hover:underline">
              Ver agenda
            </Link>
          </div>

          {reunioes.length === 0 ? (
            <EmptyState
              icon={<CalendarCheck size={22} />}
              title="Nenhuma reunião nos próximos dias"
              description="Quando você agendar reuniões, elas aparecem aqui com lembrete."
            />
          ) : (
            <div className="flex flex-col gap-space-lg">
              {doDia.length > 0 && (
                <div className="flex flex-col gap-space-sm">
                  <h3 className="text-label-sm uppercase tracking-wider text-secondary">
                    Hoje
                  </h3>
                  <ul className="flex flex-col gap-space-sm">
                    {doDia.map((r) => (
                      <ReuniaoLinha key={r.id} reuniao={r} destaque={emBreve(r)} />
                    ))}
                  </ul>
                </div>
              )}
              {Array.from(porDia.entries()).map(([dia, lista]) => (
                <div key={dia} className="flex flex-col gap-space-sm">
                  <h3 className="text-label-sm uppercase tracking-wider text-secondary">
                    {rotuloDia(lista[0].data_hora)}
                  </h3>
                  <ul className="flex flex-col gap-space-sm">
                    {lista.map((r) => (
                      <ReuniaoLinha key={r.id} reuniao={r} destaque={emBreve(r)} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Leads parados */}
        <section className="flex flex-col gap-space-md xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-headline-lg">Leads parados</h2>
            <span
              className={cn(
                "flex items-center gap-1 text-caption font-medium",
                parados.length ? "text-error" : "text-secondary",
              )}
            >
              <AlertTriangle size={14} />+{DIAS_ALERTA_SEM_RESPOSTA} dias sem contato
            </span>
          </div>

          {parados.length === 0 ? (
            <EmptyState
              icon={<MessageSquarePlus size={22} />}
              title="Tudo em dia"
              description={`Nenhum lead contatado ou com proposta está há mais de ${DIAS_ALERTA_SEM_RESPOSTA} dias sem retorno.`}
            />
          ) : (
            <>
              <div className="rounded-xl bg-surface-container-low p-space-md text-body-sm text-on-surface-variant">
                <span className="font-medium text-on-surface">
                  {parados.length} {parados.length === 1 ? "lead aguardando" : "leads aguardando"} retomada
                </span>{" "}
                para não esfriar a conversa comercial.
              </div>
              <ul className="flex flex-col gap-space-sm">
                {parados.map((l) => (
                  <li
                    key={l.id}
                    className="flex flex-col gap-space-sm rounded-xl bg-surface-container-lowest p-space-md shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-space-sm">
                      <div className="flex min-w-0 flex-col gap-1">
                        <Link
                          href={`/leads/${l.id}`}
                          className="truncate text-headline-md hover:text-primary"
                        >
                          {l.nome}
                        </Link>
                        <div className="flex items-center gap-2">
                          <StatusChip status={l.status} />
                          <span className="truncate text-caption text-secondary">
                            {l.nicho}
                          </span>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-label-sm font-medium",
                          l.dias >= 7
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700",
                        )}
                      >
                        Há {l.dias} dias
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <Link
                        href={`/leads/${l.id}`}
                        className="text-label-sm text-secondary transition-colors hover:text-primary"
                      >
                        Abrir lead
                      </Link>
                      <RegistrarContatoButton leadId={l.id}>
                        <MessageSquarePlus size={15} />
                        Registrar contato
                      </RegistrarContatoButton>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
