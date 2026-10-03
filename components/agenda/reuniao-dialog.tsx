"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { agendarReuniao, atualizarReuniao } from "@/lib/actions/reunioes";
import { FORMATO_LABEL } from "@/lib/config";
import { paraInputLocal } from "@/lib/format";
import { useAcao } from "@/lib/use-acao";
import type { Reuniao, ReuniaoFormato } from "@/types/database";

function proximaHora() {
  const d = new Date(Date.now() + 3_600_000);
  return paraInputLocal(d).slice(0, 14) + "00";
}

export function ReuniaoDialog({
  open,
  onClose,
  leadId,
  leads,
  reuniao,
}: {
  open: boolean;
  onClose: () => void;
  /** Lead fixo (página do lead). Se ausente, informe `leads` para escolher. */
  leadId?: string;
  leads?: { id: string; nome: string }[];
  /** Quando informado, o diálogo remarca/edita a reunião. */
  reuniao?: Reuniao;
}) {
  const { executar, pendente } = useAcao();
  const [lead, setLead] = React.useState("");
  const [dataHora, setDataHora] = React.useState("");
  const [formato, setFormato] = React.useState<ReuniaoFormato>("presencial");
  const [local, setLocal] = React.useState("");
  const [obs, setObs] = React.useState("");
  const [erro, setErro] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setLead(reuniao?.lead_id ?? leadId ?? "");
    setDataHora(reuniao ? paraInputLocal(reuniao.data_hora) : proximaHora());
    setFormato(reuniao?.formato ?? "presencial");
    setLocal(reuniao?.local_ou_link ?? "");
    setObs(reuniao?.observacoes ?? "");
    setErro(null);
  }, [open, reuniao, leadId]);

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    const valores = {
      lead_id: lead,
      data_hora: dataHora,
      formato,
      local_ou_link: local,
      observacoes: obs,
    };
    executar(
      async () => {
        const r = reuniao
          ? await atualizarReuniao(reuniao.id, valores)
          : await agendarReuniao(valores);
        if (!r.ok) setErro(r.error);
        return r;
      },
      {
        sucesso: reuniao ? "Reunião remarcada." : "Reunião agendada.",
        aoSucesso: onClose,
      },
    );
  }

  const placeholderLocal =
    formato === "online"
      ? "Link da chamada (Meet, Zoom…)"
      : formato === "telefone"
        ? "Número para ligar"
        : "Endereço do encontro";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={reuniao ? "Remarcar reunião" : "Agendar reunião"}
    >
      <form onSubmit={salvar} className="flex flex-col gap-space-md">
        {!leadId && !reuniao && (
          <Field label="Lead *">
            <Select value={lead} onChange={(e) => setLead(e.target.value)} required>
              <option value="">Selecione…</option>
              {leads?.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nome}
                </option>
              ))}
            </Select>
          </Field>
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Data e hora *">
            <Input
              type="datetime-local"
              value={dataHora}
              onChange={(e) => setDataHora(e.target.value)}
              required
            />
          </Field>
          <Field label="Formato">
            <Select
              value={formato}
              onChange={(e) => setFormato(e.target.value as ReuniaoFormato)}
            >
              {(Object.keys(FORMATO_LABEL) as ReuniaoFormato[]).map((f) => (
                <option key={f} value={f}>
                  {FORMATO_LABEL[f]}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Local ou link">
          <Input
            placeholder={placeholderLocal}
            value={local}
            onChange={(e) => setLocal(e.target.value)}
          />
        </Field>
        <Field label="Observações">
          <Textarea
            rows={3}
            placeholder="Ex: levar iPad com o wireframe"
            value={obs}
            onChange={(e) => setObs(e.target.value)}
          />
        </Field>
        {erro && <p className="text-body-sm text-error">{erro}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={pendente}>
            {pendente ? "Salvando…" : reuniao ? "Remarcar" : "Agendar"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function AgendarReuniaoButton({
  leadId,
  leads,
  children,
  variant = "secondary",
  size = "md",
  className,
}: {
  leadId?: string;
  leads?: { id: string; nome: string }[];
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
  className?: string;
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
      <ReuniaoDialog
        open={open}
        onClose={() => setOpen(false)}
        leadId={leadId}
        leads={leads}
      />
    </>
  );
}
