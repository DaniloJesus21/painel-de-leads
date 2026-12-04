"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { STATUS_LABEL, STATUS_ORDEM } from "@/lib/config";
import { cn } from "@/lib/utils";

function Chip({
  href,
  ativo,
  children,
}: {
  href: string;
  ativo: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      replace
      scroll={false}
      aria-current={ativo ? "true" : undefined}
      className={cn(
        "whitespace-nowrap rounded-full px-space-md py-1 text-label-sm font-medium transition-colors",
        ativo
          ? "bg-primary-fixed text-primary"
          : "bg-surface-container-low text-secondary hover:bg-surface-container hover:text-on-surface",
      )}
    >
      {children}
    </Link>
  );
}

export function LeadsToolbar({ nichos }: { nichos: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const status = params.get("status") ?? "";
  const nicho = params.get("nicho") ?? "";
  const [busca, setBusca] = React.useState(q);

  React.useEffect(() => setBusca(q), [q]);

  const href = React.useCallback(
    (mudancas: Record<string, string>) => {
      const p = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(mudancas)) {
        if (v) p.set(k, v);
        else p.delete(k);
      }
      const s = p.toString();
      return s ? `${pathname}?${s}` : pathname;
    },
    [params, pathname],
  );

  React.useEffect(() => {
    if (busca === q) return;
    const t = setTimeout(() => router.replace(href({ q: busca.trim() }), { scroll: false }), 300);
    return () => clearTimeout(t);
  }, [busca, q, href, router]);

  return (
    <div className="flex flex-col gap-space-md rounded-xl bg-surface-container-lowest p-space-md shadow-sm">
      <div className="relative">
        <Search
          size={18}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
        />
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome da empresa ou dono…"
          aria-label="Buscar leads"
          className="h-11 w-full rounded-lg bg-surface-container-low pl-10 pr-10 text-body-md outline-none ring-1 ring-transparent transition placeholder:text-outline focus:bg-surface-container-lowest focus:ring-primary-container"
        />
        {busca && (
          <button
            type="button"
            aria-label="Limpar busca"
            onClick={() => setBusca("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-secondary hover:text-on-surface"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-space-sm">
        <div className="flex items-start gap-space-sm">
          <span className="w-14 shrink-0 pt-1 text-label-sm uppercase tracking-wider text-secondary">
            Status
          </span>
          <div className="flex flex-wrap gap-space-xs">
            <Chip href={href({ status: "" })} ativo={!status}>
              Todos
            </Chip>
            {STATUS_ORDEM.map((s) => (
              <Chip key={s} href={href({ status: s })} ativo={status === s}>
                {STATUS_LABEL[s]}
              </Chip>
            ))}
          </div>
        </div>
        {nichos.length > 0 && (
          <div className="flex items-start gap-space-sm">
            <span className="w-14 shrink-0 pt-1 text-label-sm uppercase tracking-wider text-secondary">
              Nicho
            </span>
            <div className="flex flex-wrap gap-space-xs">
              <Chip href={href({ nicho: "" })} ativo={!nicho}>
                Todos
              </Chip>
              {nichos.map((n) => (
                <Chip key={n} href={href({ nicho: n })} ativo={nicho === n}>
                  {n}
                </Chip>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
