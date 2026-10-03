import Link from "next/link";
import { horaSP, ymdSP } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ReuniaoComLead } from "@/lib/queries";

const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MAX_CHIPS = 3;

export function CalendarioMes({
  ym,
  reunioes,
}: {
  ym: string; // YYYY-MM
  reunioes: ReuniaoComLead[];
}) {
  const [ano, mes] = ym.split("-").map(Number);
  const diasNoMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const offset = new Date(`${ym}-01T12:00:00-03:00`).getUTCDay();
  const hoje = ymdSP();

  const porDia = new Map<string, ReuniaoComLead[]>();
  for (const r of reunioes) {
    const k = ymdSP(r.data_hora);
    porDia.set(k, [...(porDia.get(k) ?? []), r]);
  }

  const celulas: (string | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from(
      { length: diasNoMes },
      (_, i) => `${ym}-${String(i + 1).padStart(2, "0")}`,
    ),
  ];
  while (celulas.length % 7 !== 0) celulas.push(null);

  return (
    <div className="overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
      <div className="grid grid-cols-7 bg-surface-container-low text-center text-label-sm uppercase tracking-wider text-secondary">
        {DIAS.map((d) => (
          <div key={d} className="py-space-sm">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {celulas.map((dia, i) => {
          if (!dia)
            return (
              <div
                key={`v${i}`}
                className="min-h-[56px] border-b border-r border-surface-container-low bg-surface-container-low/30 md:min-h-[104px]"
              />
            );
          const lista = porDia.get(dia) ?? [];
          const ativas = lista.filter((r) => r.status !== "cancelada");
          const ehHoje = dia === hoje;
          return (
            <div
              key={dia}
              className="flex min-h-[56px] flex-col gap-1 border-b border-r border-surface-container-low p-1 md:min-h-[104px] md:p-1.5"
            >
              <span
                className={cn(
                  "tabular flex h-6 w-6 items-center justify-center self-start rounded-full text-label-sm",
                  ehHoje ? "bg-primary-container font-semibold text-on-primary" : "text-on-surface-variant",
                )}
              >
                {Number(dia.slice(8))}
              </span>

              {/* Desktop: chips */}
              <div className="hidden flex-col gap-1 md:flex">
                {lista.slice(0, MAX_CHIPS).map((r) => (
                  <Link
                    key={r.id}
                    href={`/leads/${r.lead_id}`}
                    title={`${horaSP(r.data_hora)} · ${r.leads?.nome ?? ""}`}
                    className={cn(
                      "truncate rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors",
                      r.status === "cancelada"
                        ? "bg-surface-container text-secondary line-through"
                        : r.status === "realizada"
                          ? "bg-tertiary-fixed/60 text-tertiary hover:bg-tertiary-fixed"
                          : "bg-primary-fixed text-primary hover:bg-primary-fixed-dim",
                    )}
                  >
                    <span className="tabular">{horaSP(r.data_hora)}</span>{" "}
                    {r.leads?.nome}
                  </Link>
                ))}
                {lista.length > MAX_CHIPS && (
                  <span className="px-1.5 text-[11px] text-secondary">
                    +{lista.length - MAX_CHIPS} mais
                  </span>
                )}
              </div>

              {/* Mobile: indicador */}
              {ativas.length > 0 && (
                <span className="mx-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-container px-1 text-[10px] font-semibold text-on-primary md:hidden">
                  {ativas.length}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
