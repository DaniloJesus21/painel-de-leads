import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * O tailwind-merge precisa conhecer os tokens personalizados do tailwind.config.ts.
 * Sem isso, `text-label-md` (tamanho) é tratado como cor e apaga `text-on-primary`,
 * e espaçamentos como `px-space-md` não substituem `px-4`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: [
        "space-xs",
        "space-sm",
        "space-md",
        "space-lg",
        "space-xl",
        "gutter",
        "gutter-mobile",
        "margin",
        "margin-mobile",
      ],
    },
    classGroups: {
      "font-size": [
        {
          text: [
            "caption",
            "body-sm",
            "body-md",
            "body-lg",
            "label-sm",
            "label-md",
            "headline-md",
            "headline-lg",
            "headline-xl",
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function iniciais(nome: string) {
  const partes = nome
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (partes.length === 0) return "?";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[1][0]).toUpperCase();
}

export function soDigitos(valor: string) {
  return valor.replace(/\D/g, "");
}

export function linkWhatsApp(telefone: string | null, texto?: string) {
  if (!telefone) return null;
  let d = soDigitos(telefone);
  if (d.length < 10) return null;
  if (!d.startsWith("55")) d = "55" + d;
  return `https://wa.me/${d}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
}

export function linkMaps(...partes: (string | null | undefined)[]) {
  const q = partes.filter(Boolean).join(", ");
  if (!q) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function normalizarUrl(url: string | null | undefined) {
  if (!url) return null;
  const t = url.trim();
  if (!t) return null;
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}
