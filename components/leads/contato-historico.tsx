"use client";

import * as React from "react";
import {
  Camera,
  type LucideIcon,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Phone,
  Send,
  Store,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/form";
import { excluirContato, registrarContato } from "@/lib/actions/contatos";
import { CANAL_LABEL } from "@/lib/config";
import { formatDataHora, paraInputLocal } from "@/lib/format";
import { useAcao } from "@/lib/use-acao";
import { cn } from "@/lib/utils";
import type { Contato, ContatoCanal } from "@/types/database";
import { ContatoDialog } from "./contato-dialog";

const ICONE: Record<ContatoCanal, LucideIcon> = {
  ligacao: Phone,
  whatsapp: MessageCircle,
  instagram: Camera,
  email: Mail,
  presencial: Store,
  outro: MoreHorizontal,
};

/** Registro rápido: canal + resumo, salva com data/hora de agora. */
export function QuickContato({ leadId }: { leadId: string }) {
  const { executar, pendente } = useAcao();
  const [resumo, setResumo] = React.useState("");
  const [canal, setCanal] = React.useState<ContatoCanal>("whatsapp");

  function salvar() {
    executar(
      () =>
        registrarContato(leadId, {
          data_contato: paraInputLocal(new Date()),
          canal,
          resumo,
        }),
      { sucesso: "Contato registrado.", aoSucesso: () => setResumo("") },
    );
  }

  const canais: ContatoCanal[] = [
    "whatsapp",
    "ligacao",
    "instagram",
    "email",
    "presencial",
    "outro",
  ];

  return (
    <div id="registro-rapido" className="rounded-xl bg-surface-container-low p-space-md">
      <p className="mb-space-xs flex items-center gap-1 text-label-md font-medium">
        <Send size={16} className="text-primary" />
        Registrar novo contato
      </p>
      <Textarea
        rows={2}
        placeholder="O que foi conversado ou combinado?"
        value={resumo}
        onChange={(e) => setResumo(e.target.value)}
        className="bg-surface-container-lowest"
      />
      <div className="mt-space-sm flex flex-wrap items-center justify-between gap-space-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {canais.map((c) => {
            const Icon = ICONE[c];
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCanal(c)}
                aria-pressed={canal === c}
                className={cn(
                  "flex items-center gap-1 rounded-full px-3 py-1 text-label-sm transition-colors",
                  canal === c
                    ? "bg-primary-container text-on-primary"
                    : "bg-surface-container-lowest text-on-surface hover:bg-surface-container",
                )}
              >
                <Icon size={14} />
                {CANAL_LABEL[c]}
              </button>
            );
          })}
        </div>
        <Button size="sm" onClick={salvar} disabled={pendente}>
          {pendente ? "Salvando…" : "Salvar registro"}
        </Button>
      </div>
    </div>
  );
}

export function ContatoItem({ contato }: { contato: Contato }) {
  const { executar, pendente } = useAcao();
  const [editando, setEditando] = React.useState(false);
  const [excluindo, setExcluindo] = React.useState(false);
  const Icon = ICONE[contato.canal];

  return (
    <li className="relative">
      <span className="absolute -left-6 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary-fixed text-primary ring-4 ring-surface-container-lowest">
        <Icon size={11} />
      </span>
      <div className="group rounded-xl bg-surface-container-low p-space-md transition-colors hover:bg-surface-container">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-label-md font-semibold">
              {CANAL_LABEL[contato.canal]}
            </span>
            <span className="text-caption text-secondary">
              {formatDataHora(contato.data_contato)}
            </span>
          </div>
          <div className="flex shrink-0 gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button
              type="button"
              aria-label="Editar contato"
              onClick={() => setEditando(true)}
              className="rounded-md p-1.5 text-secondary hover:bg-surface-container-lowest hover:text-on-surface"
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              aria-label="Excluir contato"
              onClick={() => setExcluindo(true)}
              className="rounded-md p-1.5 text-secondary hover:bg-error-container hover:text-error"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
        {contato.resumo && (
          <p className="mt-1 whitespace-pre-wrap text-body-md text-on-surface-variant">
            {contato.resumo}
          </p>
        )}
      </div>

      <ContatoDialog
        open={editando}
        onClose={() => setEditando(false)}
        leadId={contato.lead_id}
        contato={contato}
      />
      <Dialog
        open={excluindo}
        onClose={() => setExcluindo(false)}
        title="Excluir contato?"
        description="Este registro será removido do histórico."
      >
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setExcluindo(false)}>
            Cancelar
          </Button>
          <Button
            disabled={pendente}
            className="bg-error text-on-error hover:bg-error/90"
            onClick={() =>
              executar(() => excluirContato(contato.id, contato.lead_id), {
                sucesso: "Contato excluído.",
                aoSucesso: () => setExcluindo(false),
              })
            }
          >
            Excluir
          </Button>
        </div>
      </Dialog>
    </li>
  );
}
