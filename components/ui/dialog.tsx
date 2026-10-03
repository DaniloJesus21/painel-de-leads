"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-inverse-surface/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "flex max-h-[92vh] w-full max-w-lg flex-col rounded-t-xl bg-surface-container-lowest shadow-xl sm:rounded-xl",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-3 px-space-lg pb-space-sm pt-space-lg">
          <div className="min-w-0">
            <h2 className="text-headline-lg text-on-surface">{title}</h2>
            {description && (
              <p className="text-caption text-secondary">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-1 text-secondary transition-colors hover:bg-surface-container hover:text-on-surface"
          >
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto px-space-lg pb-space-lg">{children}</div>
      </div>
    </div>
  );
}
