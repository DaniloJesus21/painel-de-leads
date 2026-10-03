import { Phone, Store, Video } from "lucide-react";
import { ReuniaoActions } from "@/components/agenda/reuniao-actions";
import { FORMATO_LABEL, REUNIAO_STATUS_LABEL } from "@/lib/config";
import { formatData, horaSP, rotuloDia } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Reuniao } from "@/types/database";

const FORMATO_ICONE = { presencial: Store, online: Video, telefone: Phone } as const;

export function LocalOuLink({ reuniao }: { reuniao: Reuniao }) {
  if (!reuniao.local_ou_link) return null;
  const ehLink = /^https?:\/\/|^(meet\.google|zoom\.us|teams\.microsoft)/i.test(
    reuniao.local_ou_link,
  );
  if (ehLink) {
    const href = reuniao.local_ou_link.startsWith("http")
      ? reuniao.local_ou_link
      : `https://${reuniao.local_ou_link}`;
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="break-all text-primary hover:underline"
      >
        {reuniao.local_ou_link}
      </a>
    );
  }
  return <span className="break-words">{reuniao.local_ou_link}</span>;
}

export function ReuniaoItem({ reuniao }: { reuniao: Reuniao }) {
  const Icon = FORMATO_ICONE[reuniao.formato];
  const inativa = reuniao.status !== "agendada";
  return (
    <li
      className={cn(
        "rounded-xl bg-surface-container-low p-space-md",
        inativa && "opacity-75",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="flex items-center gap-1 text-label-md font-semibold">
            <Icon size={15} className="text-primary" />
            {rotuloDia(reuniao.data_hora)} · {formatData(reuniao.data_hora)} às{" "}
            {horaSP(reuniao.data_hora)}
          </span>
          <span className="rounded-full bg-surface-container-lowest px-2 py-0.5 text-label-sm text-secondary">
            {FORMATO_LABEL[reuniao.formato]}
          </span>
          {inativa && (
            <span className="rounded-full bg-surface-container px-2 py-0.5 text-label-sm text-secondary">
              {REUNIAO_STATUS_LABEL[reuniao.status]}
            </span>
          )}
        </div>
        <ReuniaoActions reuniao={reuniao} />
      </div>
      {(reuniao.local_ou_link || reuniao.observacoes) && (
        <div className="mt-1 flex flex-col gap-0.5 text-body-sm text-secondary">
          <LocalOuLink reuniao={reuniao} />
          {reuniao.observacoes && <span>{reuniao.observacoes}</span>}
        </div>
      )}
    </li>
  );
}
