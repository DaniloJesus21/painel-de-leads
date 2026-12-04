import Link from "next/link";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

export default function LeadNaoEncontrado() {
  return (
    <div className="pt-space-xl">
      <EmptyState
        icon={<SearchX size={22} />}
        titleAs="h1"
        title="Lead não encontrado"
        description="Ele pode ter sido excluído."
        action={
          <Link href="/leads" className="mt-2 text-label-md text-primary hover:underline">
            Voltar para a lista
          </Link>
        }
      />
    </div>
  );
}
