"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import type { ActionResult } from "@/lib/actions/result";

/** Executa uma server action com feedback (toast) e transição de pendente. */
export function useAcao() {
  const [pendente, start] = React.useTransition();
  const toast = useToast();
  const router = useRouter();

  const executar = React.useCallback(
    <T,>(
      fn: () => Promise<ActionResult<T> | void>,
      opts: { sucesso?: string; aoSucesso?: (data?: T) => void } = {},
    ) => {
      start(async () => {
        const r = await fn();
        // Actions que redirecionam não retornam; as demais retornam ActionResult.
        if (r && !r.ok) {
          toast(r.error, "erro");
          return;
        }
        if (r && r.demo) {
          // Modo demonstração: nada foi gravado, então não há o que recarregar.
          toast("Modo demonstração: nada foi salvo.", "info");
          opts.aoSucesso?.(r.data);
          return;
        }
        if (opts.sucesso) toast(opts.sucesso);
        opts.aoSucesso?.(r ? r.data : undefined);
        router.refresh();
      });
    },
    [toast, router],
  );

  return { executar, pendente };
}
