import { Banknote, Handshake, Repeat, Send, Users, UserX } from "lucide-react";
import {
  ContatadosDonut,
  StatusChart,
  VendasPorMesChart,
} from "@/components/graficos/graficos-client";
import { formatBRL } from "@/lib/format";
import { calcularMetricas } from "@/lib/metricas";
import { getLeadsParaGraficos } from "@/lib/queries";

export const metadata = { title: "Gráficos · Painel de Leads" };

function Tile({
  label,
  valor,
  detalhe,
  icon,
  destaque,
}: {
  label: string;
  valor: string;
  detalhe?: string;
  icon: React.ReactNode;
  destaque?: boolean;
}) {
  return (
    <div className="flex flex-col gap-space-sm rounded-xl bg-surface-container-lowest p-space-md shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-label-sm uppercase tracking-wider text-secondary">
          {label}
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-low text-primary">
          {icon}
        </span>
      </div>
      <span
        className={`tabular text-headline-xl ${destaque ? "text-tertiary" : "text-on-surface"}`}
      >
        {valor}
      </span>
      {detalhe && <span className="text-caption text-secondary">{detalhe}</span>}
    </div>
  );
}

export default async function GraficosPage() {
  const leads = await getLeadsParaGraficos();
  const { prospeccao: p, dinheiro: d } = calcularMetricas(leads);

  return (
    <div className="flex flex-col gap-space-xl pb-space-xl">
      <div className="flex flex-col gap-space-xs pt-space-md">
        <h1 className="text-headline-xl tracking-tight">Gráficos</h1>
        <p className="text-body-md text-secondary">
          Como está sua prospecção e quanto ela está rendendo
        </p>
      </div>

      <section className="flex flex-col gap-space-md">
        <h2 className="text-headline-lg">Prospecção</h2>
        <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
          <Tile label="Empresas salvas" valor={String(p.salvos)} icon={<Users size={18} />} />
          <Tile
            label="Contatadas"
            valor={String(p.contatados)}
            detalhe={p.salvos ? `${Math.round((p.contatados / p.salvos) * 100)}% do total` : undefined}
            icon={<Send size={18} />}
          />
          <Tile
            label="Não contatadas"
            valor={String(p.naoContatados)}
            detalhe="ainda sem abordagem"
            icon={<UserX size={18} />}
          />
        </div>
        <div className="grid grid-cols-1 gap-space-md lg:grid-cols-5">
          <div className="flex flex-col gap-space-sm rounded-xl bg-surface-container-lowest p-space-md shadow-sm lg:col-span-3">
            <h3 className="text-headline-md">Leads por status</h3>
            <StatusChart dados={p.porStatus} />
          </div>
          <div className="flex flex-col gap-space-sm rounded-xl bg-surface-container-lowest p-space-md shadow-sm lg:col-span-2">
            <h3 className="text-headline-md">Contatadas x não contatadas</h3>
            <div className="flex flex-1 items-center justify-center">
              <ContatadosDonut
                contatados={p.contatados}
                naoContatados={p.naoContatados}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-space-md">
        <h2 className="text-headline-lg">Dinheiro</h2>
        <div className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
          <Tile
            label="Total vendido"
            valor={formatBRL(d.vendido)}
            detalhe={`${d.vendas} ${d.vendas === 1 ? "venda fechada" : "vendas fechadas"}`}
            icon={<Handshake size={18} />}
            destaque
          />
          <Tile
            label="Propostas em aberto"
            valor={formatBRL(d.emAberto)}
            detalhe={`${d.propostasAbertas} ${d.propostasAbertas === 1 ? "proposta enviada" : "propostas enviadas"}`}
            icon={<Banknote size={18} />}
          />
          <Tile
            label="Mensalidades"
            valor={formatBRL(d.mensalidades)}
            detalhe="recorrência mensal dos fechados"
            icon={<Repeat size={18} />}
          />
        </div>
        <div className="flex flex-col gap-space-sm rounded-xl bg-surface-container-lowest p-space-md shadow-sm">
          <h3 className="text-headline-md">Vendas por mês</h3>
          <p className="text-caption text-secondary">
            Últimos 12 meses, pela data de fechamento
          </p>
          <VendasPorMesChart dados={d.porMes} />
        </div>
      </section>
    </div>
  );
}
