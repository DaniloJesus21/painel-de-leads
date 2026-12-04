import Link from "next/link";
import { ArrowRight, Phone, Store, Video, Zap } from "lucide-react";
import { LocalOuLink } from "@/components/leads/reuniao-card";
import { ReuniaoActions } from "@/components/agenda/reuniao-actions";
import { FORMATO_LABEL, REUNIAO_STATUS_LABEL } from "@/lib/config";
import { horaSP } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ReuniaoComLead } from "@/lib/queries";

const ICONES = { presencial: Store, online: Video, telefone: Phone } as const;

export function ReuniaoLinha({
  reuniao,
  destaque = false,
  mostrarData,
}: {
  reuniao: ReuniaoComLead;
  /** Reunião nas próximas 24h: lembrete em destaque. */
  destaque?: boolean;
  mostrarData?: string;
}) {
  const Icon = ICONES[reuniao.formato];
  const inativa = reuniao.status !== "agendada";

  return (
    <li
      className={cn(
        "relative overflow-hidden rounded-xl p-space-md transition-shadow",
        inativa
          ? "bg-surface-container-low"
          : "bg-surface-container-lowest shadow-sm hover:shadow-md",
      )}
    >
      {destaque && <div className="absolute inset-y-0 left-0 w-1.5 bg-amber-500" />}
      <div className="flex flex-col gap-space-sm">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <div className="flex flex-wrap items-center gap-space-sm">
            {destaque ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-space-sm py-1 text-label-sm font-semibold text-amber-800">
                <Zap size={14} />
                Em breve · {horaSP(reuniao.data_hora)}
              </span>
            ) : (
              <span className="tabular rounded-full bg-primary-fixed px-space-sm py-1 text-label-sm font-semibold text-primary">
                {mostrarData ? `${mostrarData} · ` : ""}
                {horaSP(reuniao.data_hora)}
              </span>
            )}
            {inativa && (
              <span className="rounded-full bg-surface-container px-2 py-0.5 text-label-sm text-secondary">
                {REUNIAO_STATUS_LABEL[reuniao.status]}
              </span>
            )}
          </div>
          {reuniao.leads?.nicho && (
            <span className="rounded bg-surface-container-low px-2 py-0.5 text-label-sm text-secondary">
              {reuniao.leads.nicho}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-headline-md text-on-surface">
            {reuniao.leads?.nome ?? "Lead removido"}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-body-sm text-secondary">
            <span className="flex items-center gap-1 font-medium text-on-surface-variant">
              <Icon size={15} className="text-primary" />
              {FORMATO_LABEL[reuniao.formato]}
            </span>
            {reuniao.local_ou_link && (
              <>
                <span className="text-outline-variant">•</span>
                <LocalOuLink reuniao={reuniao} />
              </>
            )}
          </div>
          {reuniao.observacoes && (
            <p className="mt-1 text-body-sm text-secondary">{reuniao.observacoes}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs">
          <ReuniaoActions reuniao={reuniao} />
          {reuniao.leads && (
            <Link
              href={`/leads/${reuniao.leads.id}`}
              className="inline-flex items-center gap-1 rounded-lg bg-surface-container-low px-space-md py-1.5 text-label-md transition-colors hover:bg-surface-container"
            >
              Abrir lead
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}
