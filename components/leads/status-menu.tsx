"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/form";
import { statusStyle } from "@/components/ui/status-chip";
import {
  alterarStatus,
  fecharLead,
  marcarPropostaEnviada,
} from "@/lib/actions/leads";
import { STATUS_COR, STATUS_LABEL, STATUS_ORDEM } from "@/lib/config";
import { ymdSP } from "@/lib/format";
import { useAcao } from "@/lib/use-acao";
import { cn } from "@/lib/utils";
import type { LeadStatus } from "@/types/database";

/* ---------- Fechamento ---------- */

export function FechamentoDialog({
  open,
  onClose,
  leadId,
  valorInicial,
  mensalidadeInicial,
}: {
  open: boolean;
  onClose: () => void;
  leadId: string;
  valorInicial?: number | null;
  mensalidadeInicial?: number | null;
}) {
  const { executar, pendente } = useAcao();
  const [valor, setValor] = React.useState("");
  const [mensal, setMensal] = React.useState("");
  const [data, setData] = React.useState(ymdSP());
  const [erro, setErro] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setValor(valorInicial != null ? String(valorInicial).replace(".", ",") : "");
    setMensal(
      mensalidadeInicial != null ? String(mensalidadeInicial).replace(".", ",") : "",
    );
    setData(ymdSP());
    setErro(null);
  }, [open, valorInicial, mensalidadeInicial]);

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    executar(
      async () => {
        const r = await fecharLead(leadId, {
          valor_fechado: valor,
          valor_mensalidade: mensal,
          fechado_em: data,
        });
        if (!r.ok) setErro(r.error);
        return r;
      },
      { sucesso: "Lead marcado como fechado. 🎉", aoSucesso: onClose },
    );
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Fechar negócio"
      description="Informe os dados da venda"
    >
      <form onSubmit={salvar} className="flex flex-col gap-space-md">
        <Field label="Valor da venda (R$) *">
          <Input
            inputMode="decimal"
            placeholder="3.200,00"
            autoFocus
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          />
        </Field>
        <Field label="Mensalidade (R$) — opcional" hint="Hospedagem, suporte, manutenção…">
          <Input
            inputMode="decimal"
            placeholder="250,00"
            value={mensal}
            onChange={(e) => setMensal(e.target.value)}
          />
        </Field>
        <Field label="Data de fechamento">
          <Input
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            required
          />
        </Field>
        {erro && <p className="text-body-sm text-error">{erro}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={pendente}>
            {pendente ? "Salvando…" : "Confirmar fechamento"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/* ---------- Proposta ---------- */

function PropostaDialog({
  open,
  onClose,
  leadId,
  valorInicial,
}: {
  open: boolean;
  onClose: () => void;
  leadId: string;
  valorInicial?: number | null;
}) {
  const { executar, pendente } = useAcao();
  const [valor, setValor] = React.useState("");
  const [erro, setErro] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setValor(valorInicial != null ? String(valorInicial).replace(".", ",") : "");
    setErro(null);
  }, [open, valorInicial]);

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    executar(
      async () => {
        const r = await marcarPropostaEnviada(leadId, { valor_proposto: valor });
        if (!r.ok) setErro(r.error);
        return r;
      },
      { sucesso: "Status: proposta enviada.", aoSucesso: onClose },
    );
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Proposta enviada"
      description="Registre o valor proposto (pode deixar em branco)"
    >
      <form onSubmit={salvar} className="flex flex-col gap-space-md">
        <Field label="Valor proposto (R$)">
          <Input
            inputMode="decimal"
            placeholder="3.200,00"
            autoFocus
            value={valor}
            onChange={(e) => setValor(e.target.value)}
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

/* ---------- Menu de status ---------- */

export function StatusMenu({
  leadId,
  status,
  valorProposto,
  valorFechado,
  valorMensalidade,
  grande = false,
}: {
  leadId: string;
  status: LeadStatus;
  valorProposto?: number | null;
  valorFechado?: number | null;
  valorMensalidade?: number | null;
  grande?: boolean;
}) {
  const { executar, pendente } = useAcao();
  const [aberto, setAberto] = React.useState(false);
  const [pos, setPos] = React.useState({ top: 0, left: 0 });
  const [fechando, setFechando] = React.useState(false);
  const [proposta, setProposta] = React.useState(false);
  const btn = React.useRef<HTMLButtonElement>(null);
  const menu = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!aberto) return;
    const fechar = () => setAberto(false);
    const clique = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !btn.current?.contains(t)) fechar();
    };
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    document.addEventListener("mousedown", clique);
    document.addEventListener("keydown", tecla);
    window.addEventListener("scroll", fechar, true);
    window.addEventListener("resize", fechar);
    return () => {
      document.removeEventListener("mousedown", clique);
      document.removeEventListener("keydown", tecla);
      window.removeEventListener("scroll", fechar, true);
      window.removeEventListener("resize", fechar);
    };
  }, [aberto]);

  function alternar(e: React.MouseEvent) {
    e.stopPropagation();
    if (!aberto && btn.current) {
      const r = btn.current.getBoundingClientRect();
      const largura = 208;
      const altura = 6 * 40 + 8;
      const left = Math.max(8, Math.min(r.left, window.innerWidth - largura - 8));
      const top =
        r.bottom + altura > window.innerHeight - 8
          ? Math.max(8, r.top - altura - 4)
          : r.bottom + 4;
      setPos({ top, left });
    }
    setAberto((a) => !a);
  }

  function escolher(novo: LeadStatus) {
    setAberto(false);
    if (novo === status) return;
    if (novo === "fechado") return setFechando(true);
    if (novo === "proposta_enviada") return setProposta(true);
    executar(() => alterarStatus(leadId, novo), {
      sucesso: `Status: ${STATUS_LABEL[novo].toLowerCase()}.`,
    });
  }

  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={alternar}
        disabled={pendente}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label={`Status: ${STATUS_LABEL[status]}. Alterar status`}
        style={statusStyle(status)}
        className={cn(
          "inline-flex items-center gap-1 whitespace-nowrap rounded-full font-medium transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-1 disabled:opacity-60",
          grande ? "px-3 py-1 text-label-md" : "px-2.5 py-0.5 text-label-sm",
        )}
      >
        {STATUS_LABEL[status]}
        <ChevronDown size={grande ? 16 : 14} />
      </button>

      {aberto &&
        createPortal(
          <div
            ref={menu}
            role="menu"
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[65] w-52 rounded-xl bg-surface-container-lowest py-1 shadow-xl ring-1 ring-outline-variant/40"
          >
            {STATUS_ORDEM.map((s) => (
              <button
                key={s}
                type="button"
                role="menuitemradio"
                aria-checked={s === status}
                onClick={(e) => {
                  e.stopPropagation();
                  escolher(s);
                }}
                className="flex h-10 w-full items-center gap-2 px-3 text-left text-label-md text-on-surface transition-colors hover:bg-surface-container-low"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: STATUS_COR[s].base }}
                />
                <span className="flex-1">{STATUS_LABEL[s]}</span>
                {s === status && <Check size={16} className="text-primary" />}
              </button>
            ))}
          </div>,
          document.body,
        )}

      <FechamentoDialog
        open={fechando}
        onClose={() => setFechando(false)}
        leadId={leadId}
        valorInicial={valorFechado ?? valorProposto}
        mensalidadeInicial={valorMensalidade}
      />
      <PropostaDialog
        open={proposta}
        onClose={() => setProposta(false)}
        leadId={leadId}
        valorInicial={valorProposto}
      />
    </>
  );
}
