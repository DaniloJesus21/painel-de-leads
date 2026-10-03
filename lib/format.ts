import { TIMEZONE } from "@/lib/config";

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatBRL(valor: number | null | undefined) {
  return brl.format(valor ?? 0);
}

/** Brasil não tem horário de verão desde 2019: offset fixo -03:00. */
const OFFSET = "-03:00";

function partes(date: Date, opts: Intl.DateTimeFormatOptions) {
  const fmt = new Intl.DateTimeFormat("pt-BR", { timeZone: TIMEZONE, ...opts });
  const out: Record<string, string> = {};
  for (const p of fmt.formatToParts(date)) out[p.type] = p.value;
  return out;
}

function toDate(v: string | Date) {
  return typeof v === "string" ? new Date(v) : v;
}

/** YYYY-MM-DD no fuso de São Paulo. */
export function ymdSP(date: Date | string = new Date()) {
  const p = partes(toDate(date), {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return `${p.year}-${p.month}-${p.day}`;
}

/** HH:mm no fuso de São Paulo. */
export function horaSP(date: Date | string) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(toDate(date));
}

export function inicioDoDiaSP(ymd: string) {
  return new Date(`${ymd}T00:00:00${OFFSET}`);
}

export function fimDoDiaSP(ymd: string) {
  return new Date(`${ymd}T23:59:59.999${OFFSET}`);
}

export function somarDiasYmd(ymd: string, dias: number) {
  const d = new Date(`${ymd}T12:00:00${OFFSET}`);
  d.setUTCDate(d.getUTCDate() + dias);
  return ymdSP(d);
}

/** Valor para <input type="datetime-local"> a partir de um ISO. */
export function paraInputLocal(iso: string | Date | null | undefined) {
  if (!iso) return "";
  return `${ymdSP(iso)}T${horaSP(iso)}`;
}

/** Converte "YYYY-MM-DDTHH:mm" (horário de SP) para ISO UTC. */
export function deInputLocal(valor: string) {
  const v = valor.length === 16 ? `${valor}:00` : valor;
  return new Date(`${v}${OFFSET}`).toISOString();
}

export function formatData(iso: string | Date | null | undefined) {
  if (!iso) return "—";
  const d =
    typeof iso === "string" && /^\d{4}-\d{2}-\d{2}$/.test(iso)
      ? new Date(`${iso}T12:00:00${OFFSET}`)
      : toDate(iso);
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIMEZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

export function formatDataHora(iso: string | Date | null | undefined) {
  if (!iso) return "—";
  return `${formatData(iso)}, às ${horaSP(iso)}`;
}

function capitalizar(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatDiaSemana(iso: string | Date) {
  return capitalizar(
    new Intl.DateTimeFormat("pt-BR", {
      timeZone: TIMEZONE,
      weekday: "long",
    }).format(toDate(iso)),
  );
}

export function formatDataExtenso(iso: string | Date = new Date()) {
  return capitalizar(
    new Intl.DateTimeFormat("pt-BR", {
      timeZone: TIMEZONE,
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(toDate(iso)),
  );
}

/** Aceita "YYYY-MM" ou uma data. */
export function formatMesAno(ymOuData: string | Date) {
  const d =
    typeof ymOuData === "string"
      ? new Date(
          `${ymOuData.length === 7 ? `${ymOuData}-15` : ymOuData}T12:00:00${OFFSET}`,
        )
      : ymOuData;
  return capitalizar(
    new Intl.DateTimeFormat("pt-BR", {
      timeZone: TIMEZONE,
      month: "long",
      year: "numeric",
    }).format(d),
  );
}

export function mesCurto(ym: string) {
  const d = new Date(`${ym}-15T12:00:00${OFFSET}`);
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIMEZONE,
    month: "short",
  })
    .format(d)
    .replace(".", "");
}

/** Dias inteiros (calendário SP) de a até b (b - a). */
export function diasEntre(a: string | Date, b: string | Date = new Date()) {
  const ta = inicioDoDiaSP(ymdSP(a)).getTime();
  const tb = inicioDoDiaSP(ymdSP(b)).getTime();
  return Math.round((tb - ta) / 86_400_000);
}

export function tempoRelativo(iso: string) {
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "agora mesmo";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.floor(h / 24);
  return d === 1 ? "há 1 dia" : `há ${d} dias`;
}

export function rotuloDia(iso: string | Date) {
  const diff = diasEntre(new Date(), iso);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Amanhã";
  if (diff === -1) return "Ontem";
  return `${formatDiaSemana(iso)}, ${formatData(iso).slice(0, 5)}`;
}
