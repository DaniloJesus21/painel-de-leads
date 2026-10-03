"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Switch, Textarea } from "@/components/ui/form";
import { atualizarLead, criarLead } from "@/lib/actions/leads";
import { NICHOS_SUGERIDOS, STATUS_LABEL, STATUS_ORDEM } from "@/lib/config";
import {
  leadFormSchema,
  leadFormVazio,
  type LeadFormValues,
} from "@/lib/schemas";
import { useAcao } from "@/lib/use-acao";
import { cn } from "@/lib/utils";
import type { Lead } from "@/types/database";

function leadParaForm(lead: Lead): LeadFormValues {
  return {
    nome: lead.nome,
    nicho: lead.nicho,
    status: lead.status,
    nome_dono: lead.nome_dono ?? "",
    telefone: lead.telefone ?? "",
    endereco: lead.endereco ?? "",
    bairro: lead.bairro ?? "",
    cidade: lead.cidade ?? "",
    tem_instagram: lead.tem_instagram,
    instagram_url: lead.instagram_url ?? "",
    muitas_avaliacoes: lead.muitas_avaliacoes,
    avaliacoes_qtd: lead.avaliacoes_qtd?.toString() ?? "",
    estilo_site: lead.estilo_site ?? "",
    cores: lead.cores ?? "",
    link_site: lead.link_site ?? "",
    observacoes: lead.observacoes ?? "",
  };
}

function Grupo({
  titulo,
  children,
  defaultOpen = false,
}: {
  titulo: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <div className="rounded-xl bg-surface-container-low/60">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3 py-2.5 text-label-md text-on-surface"
      >
        {titulo}
        <ChevronDown
          size={18}
          className={cn("text-secondary transition-transform", open && "rotate-180")}
        />
      </button>
      {open && <div className="flex flex-col gap-3 px-3 pb-3">{children}</div>}
    </div>
  );
}

export function LeadFormDialog({
  open,
  onClose,
  lead,
}: {
  open: boolean;
  onClose: () => void;
  lead?: Lead;
}) {
  const router = useRouter();
  const { executar, pendente } = useAcao();
  const editando = !!lead;

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: lead ? leadParaForm(lead) : leadFormVazio,
  });

  React.useEffect(() => {
    if (open) reset(lead ? leadParaForm(lead) : leadFormVazio);
  }, [open, lead, reset]);

  const temInstagram = watch("tem_instagram");
  const muitasAvaliacoes = watch("muitas_avaliacoes");

  const onSubmit = handleSubmit((values) => {
    if (lead) {
      executar(() => atualizarLead(lead.id, values), {
        sucesso: "Lead atualizado.",
        aoSucesso: onClose,
      });
    } else {
      executar(() => criarLead(values), {
        sucesso: "Lead cadastrado.",
        aoSucesso: (data) => {
          onClose();
          if (data?.id) router.push(`/leads/${data.id}`);
        },
      });
    }
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editando ? "Editar lead" : "Cadastrar novo lead"}
      description={
        editando
          ? "Atualize os dados da empresa"
          : "Adicione uma empresa local para prospectar"
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-space-md">
        <Field label="Nome da empresa *" error={errors.nome?.message}>
          <Input
            placeholder="Ex: Barbearia Don Corleone"
            autoFocus
            {...register("nome")}
          />
        </Field>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Nicho *" error={errors.nicho?.message}>
            <Input
              list="nichos-sugeridos"
              placeholder="Ex: Barbearia"
              {...register("nicho")}
            />
            <datalist id="nichos-sugeridos">
              {NICHOS_SUGERIDOS.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </Field>
          {!editando && (
            <Field label="Status inicial">
              <Select {...register("status")}>
                {STATUS_ORDEM.slice(0, 3).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </div>

        <Grupo titulo="Contato e localização" defaultOpen={editando}>
          <Field label="Nome do dono / decisor">
            <Input {...register("nome_dono")} />
          </Field>
          <Field label="Telefone / WhatsApp comercial">
            <Input
              type="tel"
              inputMode="tel"
              placeholder="(11) 98765-4321"
              {...register("telefone")}
            />
          </Field>
          <Field label="Endereço">
            <Input placeholder="Rua, número e complemento" {...register("endereco")} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Bairro">
              <Input {...register("bairro")} />
            </Field>
            <Field label="Cidade / UF">
              <Input placeholder="São Paulo - SP" {...register("cidade")} />
            </Field>
          </div>
        </Grupo>

        <Grupo titulo="Presença online" defaultOpen={editando}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-label-md">Tem Instagram?</span>
            <Controller
              control={control}
              name="tem_instagram"
              render={({ field }) => (
                <Switch
                  label="Tem Instagram"
                  checked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
          {temInstagram && (
            <Field label="Link ou @ do Instagram">
              <Input placeholder="@perfil ou https://instagram.com/perfil" {...register("instagram_url")} />
            </Field>
          )}
          <div className="flex items-center justify-between gap-3">
            <span className="text-label-md">Muitas avaliações no Google?</span>
            <Controller
              control={control}
              name="muitas_avaliacoes"
              render={({ field }) => (
                <Switch
                  label="Muitas avaliações"
                  checked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
          {muitasAvaliacoes && (
            <Field label="Quantidade de avaliações (opcional)" error={errors.avaliacoes_qtd?.message}>
              <Input inputMode="numeric" placeholder="Ex: 184" {...register("avaliacoes_qtd")} />
            </Field>
          )}
        </Grupo>

        <Grupo titulo="Para o site e observações" defaultOpen={editando}>
          <Field label="Estilo desejado">
            <Textarea
              rows={2}
              placeholder="Ex: moderno, vintage, foco em agendamento"
              {...register("estilo_site")}
            />
          </Field>
          <Field label="Cores preferidas">
            <Input placeholder="Ex: #121212 preto e #D4AF37 dourado" {...register("cores")} />
          </Field>
          <Field label="Link do site criado / protótipo">
            <Input type="url" placeholder="https://" {...register("link_site")} />
          </Field>
          <Field label="Observações">
            <Textarea rows={3} {...register("observacoes")} />
          </Field>
        </Grupo>

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={pendente}>
            {pendente ? "Salvando…" : editando ? "Salvar alterações" : "Salvar lead"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
