import { Suspense } from "react";
import Link from "next/link";
import { SearchX, Users } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { LeadsToolbar } from "@/components/leads/leads-toolbar";
import { NovoLeadButton } from "@/components/leads/novo-lead-button";
import { StatusMenu } from "@/components/leads/status-menu";
import { getLeadsLista, getNichos } from "@/lib/queries";
import { iniciais } from "@/lib/utils";

export const metadata = { title: "Leads · Painel de Leads" };

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: { q?: string; status?: string; nicho?: string };
}) {
  const { q, status, nicho } = searchParams;
  const [leads, nichos] = await Promise.all([
    getLeadsLista({ q, status, nicho }),
    getNichos(),
  ]);
  const filtrando = !!(q || status || nicho);

  return (
    <div className="flex flex-col gap-space-lg pb-space-xl">
      <div className="flex flex-col justify-between gap-space-md pt-space-md md:flex-row md:items-center">
        <div className="flex flex-col gap-space-xs">
          <h1 className="text-headline-xl tracking-tight">Leads</h1>
          <p className="text-body-md text-secondary">
            Gerencie suas oportunidades de sites e landing pages locais
          </p>
        </div>
        <NovoLeadButton className="self-start md:self-auto" />
      </div>

      <Suspense fallback={null}>
        <LeadsToolbar nichos={nichos} />
      </Suspense>

      {leads.length === 0 ? (
        filtrando ? (
          <EmptyState
            icon={<SearchX size={22} />}
            title="Nenhum lead encontrado"
            description="Ajuste a busca ou os filtros para ver outros resultados."
          />
        ) : (
          <EmptyState
            icon={<Users size={22} />}
            title="Você ainda não tem leads"
            description="Cadastre a primeira empresa local que você quer prospectar."
            action={<NovoLeadButton className="mt-2" />}
          />
        )
      ) : (
        <div className="rounded-xl bg-surface-container-lowest shadow-sm">
          <div className="hidden grid-cols-12 rounded-t-xl bg-surface-container-low px-space-lg py-space-sm text-label-sm uppercase tracking-wider text-secondary md:grid">
            <div className="col-span-6">Empresa</div>
            <div className="col-span-3">Status do contato</div>
            <div className="col-span-3">Nicho de mercado</div>
          </div>
          <ul className="divide-y divide-surface-container-low">
            {leads.map((lead) => (
              <li
                key={lead.id}
                className="grid grid-cols-12 items-center gap-y-1 px-space-md py-space-md transition-colors hover:bg-surface-container-low/50 md:px-space-lg"
              >
                <Link
                  href={`/leads/${lead.id}`}
                  className="col-span-12 flex min-w-0 items-center gap-space-md md:col-span-6"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary-container text-label-md font-semibold text-on-secondary-fixed">
                    {iniciais(lead.nome)}
                  </span>
                  <span className="truncate text-headline-md text-on-surface">
                    {lead.nome}
                  </span>
                </Link>
                <div className="col-span-7 pl-[52px] md:col-span-3 md:pl-0">
                  <StatusMenu leadId={lead.id} status={lead.status} />
                </div>
                <div className="col-span-5 truncate text-right text-body-md text-secondary md:col-span-3 md:text-left">
                  {lead.nicho}
                </div>
              </li>
            ))}
          </ul>
          <p className="rounded-b-xl bg-surface-container-low/30 px-space-lg py-space-md text-body-sm text-secondary">
            {leads.length} {leads.length === 1 ? "lead" : "leads"}
            {filtrando && " encontrados"}
          </p>
        </div>
      )}
    </div>
  );
}
