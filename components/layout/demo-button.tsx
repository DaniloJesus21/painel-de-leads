"use client";

import { useFormStatus } from "react-dom";
import { Loader2, PlayCircle } from "lucide-react";
import { entrarDemo } from "@/lib/actions/demo";

function Botao() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex h-11 w-full items-center justify-center gap-space-xs rounded-lg text-label-md font-medium text-primary ring-1 ring-primary-fixed-dim transition-colors hover:bg-primary-fixed disabled:opacity-60"
    >
      {pending ? (
        <Loader2 size={18} className="animate-spin" />
      ) : (
        <>
          <PlayCircle size={18} />
          Acessar demonstração
        </>
      )}
    </button>
  );
}

export function DemoButton() {
  return (
    <form action={entrarDemo} className="flex flex-col gap-space-xs">
      <Botao />
      <p className="text-center text-caption text-secondary">
        Explore com dados fictícios. Nada do que você editar é salvo.
      </p>
    </form>
  );
}
