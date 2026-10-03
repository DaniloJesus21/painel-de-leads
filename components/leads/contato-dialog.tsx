"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { atualizarContato, registrarContato } from "@/lib/actions/contatos";
import { CANAL_LABEL } from "@/lib/config";
import { paraInputLocal } from "@/lib/format";
import { useAcao } from "@/lib/use-acao";
import type { Contato, ContatoCanal } from "@/types/database";

export function ContatoDialog({
  open,
  onClose,
  leadId,
  contato,
  canalInicial = "ligacao",
}: {
  open: boolean;
  onClose: () => void;
  leadId: string;
  contato?: Contato;
  canalInicial?: ContatoCanal;
}) {
  const { executar, pendente } = useAcao();
  const [data, setData] = React.useState("");
  const [canal, setCanal] = React.useState<ContatoCanal>(canalInicial);
  const [resumo, setResumo] = React.useState("");
  const [erro, setErro] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setData(paraInputLocal(contato?.data_contato ?? new Date()));
    setCanal(contato?.canal ?? canalInicial);
    setResumo(contato?.resumo ?? "");
    setErro(null);
  }, [open, contato, canalInicial]);

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    const valores = { data_contato: data, canal, resumo };
    executar(
      async () => {
        const r = contato
          ? await atualizarContato(contato.id, leadId, valores)
          : await registrarContato(leadId, valores);
        if (!r.ok) setErro(r.error);
        return r;
      },
      {
        sucesso: contato ? "Contato atualizado." : "Contato registrado.",
        aoSucesso: onClose,
      },
    );
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={contato ? "Editar contato" : "Registrar contato"}
    >
      <form onSubmit={salvar} className="flex flex-col gap-space-md">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Data e hora">
            <Input
              type="datetime-local"
              value={data}
              onChange={(e) => setData(e.target.value)}
              required
            />
          </Field>
          <Field label="Canal">
            <Select
              value={canal}
              onChange={(e) => setCanal(e.target.value as ContatoCanal)}
            >
              {(Object.keys(CANAL_LABEL) as ContatoCanal[]).map((c) => (
                <option key={c} value={c}>
                  {CANAL_LABEL[c]}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Resumo">
          <Textarea
            rows={4}
            autoFocus
            placeholder="O que foi conversado ou combinado?"
            value={resumo}
            onChange={(e) => setResumo(e.target.value)}
          />
        </Field>
        {erro && <p className="text-body-sm text-error">{erro}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={pendente}>
            {pendente ? "Salvando…" : "Salvar"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/** Botão que abre o diálogo de contato — usado nas listas (1 clique). */
export function RegistrarContatoButton({
  leadId,
  children,
  className,
  variant = "secondary",
  size = "sm",
}: {
  leadId: string;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => setOpen(true)}
      >
        {children}
      </Button>
      <ContatoDialog open={open} onClose={() => setOpen(false)} leadId={leadId} />
    </>
  );
}
