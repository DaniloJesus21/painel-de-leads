"use client";

import * as React from "react";
import { CalendarClock, CheckCircle2, Trash2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { alterarStatusReuniao, excluirReuniao } from "@/lib/actions/reunioes";
import { useAcao } from "@/lib/use-acao";
import type { Reuniao } from "@/types/database";
import { ReuniaoDialog } from "./reuniao-dialog";

export function ReuniaoActions({ reuniao }: { reuniao: Reuniao }) {
  const { executar, pendente } = useAcao();
  const [remarcando, setRemarcando] = React.useState(false);
  const [excluindo, setExcluindo] = React.useState(false);
  const agendada = reuniao.status === "agendada";

  return (
    <div className="flex flex-wrap items-center gap-1">
      {agendada ? (
        <>
          <Button
            variant="success"
            size="sm"
            disabled={pendente}
            onClick={() =>
              executar(() => alterarStatusReuniao(reuniao.id, "realizada"), {
                sucesso: "Reunião marcada como realizada.",
              })
            }
          >
            <CheckCircle2 size={14} />
            Realizada
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setRemarcando(true)}>
            <CalendarClock size={14} />
            Remarcar
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={pendente}
            onClick={() =>
              executar(() => alterarStatusReuniao(reuniao.id, "cancelada"), {
                sucesso: "Reunião cancelada.",
              })
            }
          >
            <XCircle size={14} />
            Cancelar
          </Button>
        </>
      ) : (
        <>
          <Button variant="ghost" size="sm" onClick={() => setRemarcando(true)}>
            <CalendarClock size={14} />
            Reagendar
          </Button>
          <Button
            variant="danger"
            size="sm"
            aria-label="Excluir reunião"
            onClick={() => setExcluindo(true)}
          >
            <Trash2 size={14} />
          </Button>
        </>
      )}

      <ReuniaoDialog
        open={remarcando}
        onClose={() => setRemarcando(false)}
        reuniao={reuniao}
      />
      <Dialog
        open={excluindo}
        onClose={() => setExcluindo(false)}
        title="Excluir reunião?"
      >
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setExcluindo(false)}>
            Cancelar
          </Button>
          <Button
            disabled={pendente}
            className="bg-error text-on-error hover:bg-error/90"
            onClick={() =>
              executar(() => excluirReuniao(reuniao.id), {
                sucesso: "Reunião excluída.",
                aoSucesso: () => setExcluindo(false),
              })
            }
          >
            Excluir
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
