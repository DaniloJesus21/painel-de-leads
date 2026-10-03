"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { STATUS_COR, STATUS_LABEL } from "@/lib/config";
import { formatBRL, formatMesAno } from "@/lib/format";
import type { Metricas } from "@/lib/metricas";

const PRIMARIA = "#4F46E5";
const EIXO = "#64748B";
const GRADE = "#E2E8F0";

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #E2E8F0",
  boxShadow: "0 4px 6px -1px rgba(15,23,42,.06)",
  fontSize: 13,
};

export function StatusChart({ dados }: { dados: Metricas["prospeccao"]["porStatus"] }) {
  const linhas = dados.map((d) => ({
    nome: STATUS_LABEL[d.status],
    total: d.total,
    cor: STATUS_COR[d.status].base,
  }));
  return (
    <div className="h-64 w-full" role="img" aria-label="Leads por status">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={linhas} layout="vertical" margin={{ left: 8, right: 24 }}>
          <CartesianGrid horizontal={false} stroke={GRADE} />
          <XAxis type="number" allowDecimals={false} stroke={EIXO} fontSize={12} />
          <YAxis
            type="category"
            dataKey="nome"
            width={118}
            stroke={EIXO}
            fontSize={12}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "#F2F3FF" }}
            contentStyle={tooltipStyle}
            formatter={(v) => [v as number, "Leads"]}
          />
          <Bar dataKey="total" radius={[0, 6, 6, 0]} barSize={18}>
            {linhas.map((l) => (
              <Cell key={l.nome} fill={l.cor} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ContatadosDonut({
  contatados,
  naoContatados,
}: {
  contatados: number;
  naoContatados: number;
}) {
  const total = contatados + naoContatados;
  const dados = [
    { nome: "Contatados", valor: contatados, cor: PRIMARIA },
    { nome: "Não contatados", valor: naoContatados, cor: "#CBD5E1" },
  ];
  const pct = total ? Math.round((contatados / total) * 100) : 0;

  return (
    <div className="flex flex-col items-center gap-space-sm">
      <div
        className="relative h-44 w-44"
        role="img"
        aria-label={`${pct}% dos leads já foram contatados`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={total ? dados : [{ nome: "Vazio", valor: 1, cor: "#E2E8F0" }]}
              dataKey="valor"
              nameKey="nome"
              innerRadius={58}
              outerRadius={80}
              paddingAngle={total ? 2 : 0}
              stroke="none"
            >
              {(total ? dados : [{ nome: "Vazio", valor: 1, cor: "#E2E8F0" }]).map(
                (d) => (
                  <Cell key={d.nome} fill={d.cor} />
                ),
              )}
            </Pie>
            {total > 0 && <Tooltip contentStyle={tooltipStyle} />}
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="tabular text-headline-xl">{pct}%</span>
          <span className="text-caption text-secondary">contatados</span>
        </div>
      </div>
      <ul className="flex gap-space-md text-label-sm text-secondary">
        {dados.map((d) => (
          <li key={d.nome} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.cor }} />
            {d.nome}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function VendasPorMesChart({ dados }: { dados: Metricas["dinheiro"]["porMes"] }) {
  const vazio = dados.every((d) => d.total === 0);
  return (
    <div className="relative h-64 w-full" role="img" aria-label="Total vendido por mês">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados} margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} stroke={GRADE} />
          <XAxis dataKey="rotulo" stroke={EIXO} fontSize={12} tickLine={false} />
          <YAxis
            stroke={EIXO}
            fontSize={12}
            tickLine={false}
            axisLine={false}
            width={56}
            tickFormatter={(v: number) =>
              v >= 1000 ? `${(v / 1000).toLocaleString("pt-BR")}k` : String(v)
            }
          />
          <Tooltip
            cursor={{ fill: "#F2F3FF" }}
            contentStyle={tooltipStyle}
            labelFormatter={(_, p) => (p?.[0] ? formatMesAno(p[0].payload.mes) : "")}
            formatter={(v) => [formatBRL(v as number), "Vendido"]}
          />
          <Bar dataKey="total" fill={PRIMARIA} radius={[6, 6, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
      {vazio && (
        <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-body-sm text-secondary">
          Nenhuma venda registrada ainda
        </p>
      )}
    </div>
  );
}
