"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function Collapsible({
  title,
  subtitle,
  icon,
  right,
  defaultOpen = false,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  right?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm",
        className,
      )}
    >
      <div className="flex items-center gap-2 pr-space-md">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex min-w-0 flex-1 items-center gap-space-sm p-space-md text-left transition-colors hover:bg-surface-container-low"
        >
          {icon && (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary">
              {icon}
            </span>
          )}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-headline-md text-on-surface">{title}</span>
            {subtitle && (
              <span className="truncate text-caption text-secondary">
                {subtitle}
              </span>
            )}
          </span>
          <ChevronDown
            size={20}
            className={cn(
              "shrink-0 text-secondary transition-transform",
              open && "rotate-180",
            )}
          />
        </button>
        {right}
      </div>
      {open && <div className="px-space-md pb-space-md">{children}</div>}
    </section>
  );
}
