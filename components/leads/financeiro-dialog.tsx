"use client";

import * as React from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/form";
import { salvarFinanceiro } from "@/lib/actions/leads";
import { useAcao } from "@/lib/use-acao";
import type { Lead } from "@/types/database";

const num = (v: number | null) => (v != null ? String(v).replace(".", ",") : "");

export function FinanceiroEditButton({ lead }: { lead: Lead }) {
  const { executar, pendente } = useAcao();
  const [open, setOpen] = React.useState(false);
  const [proposto, setProposto] = React.useState("");
  const [fechado, setFechado] = React.useState("");
  const [mensal, setMensal] = React.useState("");
  const [data, setData] = React.useState("");
  const [erro, setErro] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setProposto(num(lead.valor_proposto));
    setFechado(num(lead.valor_fechado));
    setMensal(num(lead.valor_mensalidade));
    setData(lead.fechado_em ?? "");
    setErro(null);
  }, [open, lead]);

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    executar(
      async () => {
        const r = await salvarFinanceiro(lead.id, {
          valor_proposto: proposto,
          valor_fechado: fechado,
          valor_mensalidade: mensal,
          fechado_em: data,
        });
        if (!r.ok) setErro(r.error);
        return r;
      },
      { sucesso: "Valores atualizados.", aoSucesso: () => setOpen(false) },
    );
  }

  return (
    <>
      <button
        type="button"
        aria-label="Editar valores"
        onClick={() => setOpen(true)}
        className="rounded p-1 text-secondary hover:bg-surface-container hover:text-on-surface"
      >
        <Pencil size={16} />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Financeiro da oportunidade">
        <form onSubmit={salvar} className="flex flex-col gap-space-md">
          <Field label="Valor proposto (R$)">
            <Input inputMode="decimal" value={proposto} onChange={(e) => setProposto(e.target.value)} />
          </Field>
          <Field label="Valor da venda (R$)">
            <Input inputMode="decimal" value={fechado} onChange={(e) => setFechado(e.target.value)} />
          </Field>
          <Field label="Mensalidade (R$)">
            <Input inputMode="decimal" value={mensal} onChange={(e) => setMensal(e.target.value)} />
          </Field>
          <Field label="Data de fechamento">
            <Input type="date" value={data} onChange={(e) => setData(e.target.value)} />
          </Field>
          {erro && <p className="text-body-sm text-error">{erro}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={pendente}>
              {pendente ? "Salvando…" : "Salvar"}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
