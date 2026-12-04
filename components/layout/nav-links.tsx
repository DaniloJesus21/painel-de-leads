"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CalendarDays, LayoutGrid, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const ITENS = [
  { href: "/", label: "Início", icon: LayoutGrid },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/graficos", label: "Gráficos", icon: BarChart3 },
];

function ativo(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SidebarLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu principal" className="mt-space-md flex flex-col gap-space-xs px-space-sm">
      {ITENS.map(({ href, label, icon: Icon }) => {
        const on = ativo(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex items-center gap-space-sm rounded-lg px-space-md py-space-sm text-label-md transition-colors",
              on
                ? "bg-primary-fixed text-primary"
                : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface",
            )}
          >
            <Icon size={20} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Menu principal"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-outline-variant/30 bg-surface-container-lowest/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {ITENS.map(({ href, label, icon: Icon }) => {
        const on = ativo(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium",
              on ? "text-primary" : "text-secondary",
            )}
          >
            <span
              className={cn(
                "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                on && "bg-primary-fixed",
              )}
            >
              <Icon size={20} />
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
