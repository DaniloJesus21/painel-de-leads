"use client";

import * as React from "react";
import {
  CalendarDays,
  CheckCircle2,
  MessageSquarePlus,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ReuniaoDialog } from "@/components/agenda/reuniao-dialog";
import { excluirLeadERedirecionar } from "@/lib/actions/leads";
import { useAcao } from "@/lib/use-acao";
import type { Lead } from "@/types/database";
import { ContatoDialog } from "./contato-dialog";
import { LeadFormDialog } from "./lead-form-dialog";
import { FechamentoDialog } from "./status-menu";

export function LeadActions({ lead }: { lead: Lead }) {
  const { executar, pendente } = useAcao();
  const [contato, setContato] = React.useState(false);
  const [reuniao, setReuniao] = React.useState(false);
  const [fechar, setFechar] = React.useState(false);
  const [editar, setEditar] = React.useState(false);
  const [excluir, setExcluir] = React.useState(false);

  return (
    <div className="flex flex-wrap items-center gap-space-sm">
      <Button onClick={() => setContato(true)}>
        <MessageSquarePlus size={18} />
        Registrar contato
      </Button>
      <Button variant="secondary" onClick={() => setReuniao(true)}>
        <CalendarDays size={18} />
        Agendar reunião
      </Button>
      {lead.status !== "fechado" && (
        <Button variant="success" onClick={() => setFechar(true)}>
          <CheckCircle2 size={18} />
          Marcar como fechado
        </Button>
      )}
      <Button variant="secondary" onClick={() => setEditar(true)}>
        <Pencil size={16} />
        Editar
      </Button>
      <Button
        variant="danger"
        size="icon"
        aria-label="Excluir lead"
        onClick={() => setExcluir(true)}
      >
        <Trash2 size={18} />
      </Button>

      <ContatoDialog open={contato} onClose={() => setContato(false)} leadId={lead.id} canalInicial="whatsapp" />
      <ReuniaoDialog open={reuniao} onClose={() => setReuniao(false)} leadId={lead.id} />
      <FechamentoDialog
        open={fechar}
        onClose={() => setFechar(false)}
        leadId={lead.id}
        valorInicial={lead.valor_fechado ?? lead.valor_proposto}
        mensalidadeInicial={lead.valor_mensalidade}
      />
      <LeadFormDialog open={editar} onClose={() => setEditar(false)} lead={lead} />
      <Dialog
        open={excluir}
        onClose={() => setExcluir(false)}
        title="Excluir lead?"
        description={`"${lead.nome}" e todo o histórico de contatos e reuniões serão removidos. Esta ação não pode ser desfeita.`}
      >
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setExcluir(false)}>
            Cancelar
          </Button>
          <Button
            disabled={pendente}
            className="bg-error text-on-error hover:bg-error/90"
            onClick={() => executar(() => excluirLeadERedirecionar(lead.id))}
          >
            {pendente ? "Excluindo…" : "Excluir definitivamente"}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
