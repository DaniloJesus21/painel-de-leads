import Link from "next/link";
import { CalendarX, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { AgendarReuniaoButton } from "@/components/agenda/reuniao-dialog";
import { CalendarioMes } from "@/components/agenda/calendario-mes";
import { ReuniaoLinha } from "@/components/agenda/reuniao-linha";
import { Collapsible } from "@/components/ui/collapsible";
import { EmptyState } from "@/components/ui/empty-state";
import {
  fimDoDiaSP,
  formatData,
  formatMesAno,
  inicioDoDiaSP,
  rotuloDia,
  somarDiasYmd,
  ymdSP,
} from "@/lib/format";
import {
  getLeadsOpcoes,
  getReunioesPeriodo,
  type ReuniaoComLead,
} from "@/lib/queries";
import { cn } from "@/lib/utils";

export const metadata = { title: "Agenda · Painel de Leads" };

function mesAdjacente(ym: string, delta: number) {
  const [a, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function agrupar(lista: ReuniaoComLead[]) {
  const mapa = new Map<string, ReuniaoComLead[]>();
  for (const r of lista) {
    const k = ymdSP(r.data_hora);
    mapa.set(k, [...(mapa.get(k) ?? []), r]);
  }
  return Array.from(mapa.entries());
}

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: { view?: string; mes?: string };
}) {
  const view = searchParams.view === "lista" ? "lista" : "mes";
  const hoje = ymdSP();
  const ym = /^\d{4}-(0[1-9]|1[0-2])$/.test(searchParams.mes ?? "")
    ? searchParams.mes!
    : hoje.slice(0, 7);

  const leads = await getLeadsOpcoes();

  const abas = (
    <div className="inline-flex rounded-lg bg-surface-container p-0.5">
      {[
        { id: "mes", label: "Mês" },
        { id: "lista", label: "Lista" },
      ].map((a) => (
        <Link
          key={a.id}
          href={a.id === "mes" ? `/agenda?mes=${ym}` : "/agenda?view=lista"}
          className={cn(
            "rounded-md px-space-md py-1.5 text-label-md transition-colors",
            view === a.id
              ? "bg-surface-container-lowest text-primary shadow-sm"
              : "text-secondary hover:text-on-surface",
          )}
        >
          {a.label}
        </Link>
      ))}
    </div>
  );

  let corpo: React.ReactNode;

  if (view === "mes") {
    const primeiro = `${ym}-01`;
    const ultimo = somarDiasYmd(`${mesAdjacente(ym, 1)}-01`, -1);
    const reunioes = await getReunioesPeriodo(
      inicioDoDiaSP(primeiro),
      fimDoDiaSP(ultimo),
    );
    corpo = (
      <>
        <div className="flex items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-xs">
            <Link
              href={`/agenda?mes=${mesAdjacente(ym, -1)}`}
              aria-label="Mês anterior"
              className="rounded-lg p-2 text-secondary hover:bg-surface-container hover:text-on-surface"
            >
              <ChevronLeft size={20} />
            </Link>
            <h2 className="min-w-[10rem] text-center text-headline-lg">
              {formatMesAno(ym)}
            </h2>
            <Link
              href={`/agenda?mes=${mesAdjacente(ym, 1)}`}
              aria-label="Próximo mês"
              className="rounded-lg p-2 text-secondary hover:bg-surface-container hover:text-on-surface"
            >
              <ChevronRight size={20} />
            </Link>
          </div>
          {ym !== hoje.slice(0, 7) && (
            <Link
              href="/agenda"
              className="text-label-md text-primary hover:underline"
            >
              Hoje
            </Link>
          )}
        </div>

        <CalendarioMes ym={ym} reunioes={reunioes} />

        <div className="md:hidden">
          {reunioes.length === 0 ? (
            <EmptyState
              icon={<CalendarX size={22} />}
              title="Sem reuniões neste mês"
            />
          ) : (
            <div className="flex flex-col gap-space-lg">
              {agrupar(reunioes).map(([dia, lista]) => (
                <div key={dia} className="flex flex-col gap-space-sm">
                  <h3 className="text-label-sm uppercase tracking-wider text-secondary">
                    {rotuloDia(lista[0].data_hora)} · {formatData(dia).slice(0, 5)}
                  </h3>
                  <ul className="flex flex-col gap-space-sm">
                    {lista.map((r) => (
                      <ReuniaoLinha key={r.id} reuniao={r} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </>
    );
  } else {
    const [proximas, anteriores] = await Promise.all([
      getReunioesPeriodo(
        inicioDoDiaSP(hoje),
        fimDoDiaSP(somarDiasYmd(hoje, 365)),
        true,
      ),
      getReunioesPeriodo(
        inicioDoDiaSP(somarDiasYmd(hoje, -60)),
        new Date(inicioDoDiaSP(hoje).getTime() - 1),
      ),
    ]);
    const anterioresOrdenadas = [...anteriores].reverse();

    corpo = (
      <>
        {proximas.length === 0 ? (
          <EmptyState
            icon={<CalendarX size={22} />}
            title="Nenhuma reunião agendada"
            description="Agende uma reunião para vê-la aqui."
            action={
              <AgendarReuniaoButton leads={leads} variant="primary" className="mt-2">
                <Plus size={18} />
                Nova reunião
              </AgendarReuniaoButton>
            }
          />
        ) : (
          <div className="flex flex-col gap-space-lg">
            {agrupar(proximas).map(([dia, lista]) => (
              <div key={dia} className="flex flex-col gap-space-sm">
                <h2 className="text-label-sm uppercase tracking-wider text-secondary">
                  {rotuloDia(lista[0].data_hora)} · {formatData(dia).slice(0, 5)}
                </h2>
                <ul className="flex flex-col gap-space-sm">
                  {lista.map((r) => (
                    <ReuniaoLinha key={r.id} reuniao={r} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {anterioresOrdenadas.length > 0 && (
          <Collapsible
            title="Reuniões anteriores"
            subtitle="Últimos 60 dias — marque as pendentes como realizadas"
          >
            <ul className="flex flex-col gap-space-sm">
              {anterioresOrdenadas.map((r) => (
                <ReuniaoLinha
                  key={r.id}
                  reuniao={r}
                  mostrarData={formatData(r.data_hora).slice(0, 5)}
                />
              ))}
            </ul>
          </Collapsible>
        )}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-space-lg pb-space-xl">
      <div className="flex flex-col justify-between gap-space-md pt-space-md md:flex-row md:items-center">
        <div className="flex flex-col gap-space-xs">
          <h1 className="text-headline-xl tracking-tight">Agenda</h1>
          <p className="text-body-md text-secondary">
            Todas as suas reuniões com leads
          </p>
        </div>
        <div className="flex items-center gap-space-sm self-start md:self-auto">
          {abas}
          <AgendarReuniaoButton leads={leads} variant="primary">
            <Plus size={18} />
            Nova reunião
          </AgendarReuniaoButton>
        </div>
      </div>
      {corpo}
    </div>
  );
}
