"use client";

import { LogOut } from "lucide-react";
import { sair } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

export function LogoutButton({
  className,
  mostrarTexto = true,
  texto = "Sair",
}: {
  className?: string;
  mostrarTexto?: boolean;
  texto?: string;
}) {
  return (
    <form action={sair}>
      <button
        type="submit"
        aria-label={texto}
        className={cn(
          "flex items-center gap-space-xs rounded-lg px-space-sm py-1 text-label-sm text-secondary transition-colors hover:bg-error-container hover:text-error",
          className,
        )}
      >
        <LogOut size={16} />
        {mostrarTexto && <span>{texto}</span>}
      </button>
    </form>
  );
}
