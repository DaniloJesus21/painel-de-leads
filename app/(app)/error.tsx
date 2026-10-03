"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function Erro({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="pt-space-xl">
      <EmptyState
        icon={<AlertCircle size={22} />}
        title="Algo deu errado"
        description={error.message || "Não foi possível carregar esta página."}
        action={
          <Button className="mt-2" onClick={reset}>
            Tentar novamente
          </Button>
        }
      />
    </div>
  );
}
