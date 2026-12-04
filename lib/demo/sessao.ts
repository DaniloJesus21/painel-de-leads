import "server-only";
import { cookies } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { DEMO_COOKIE } from "./constantes";

export { DEMO_COOKIE, DEMO_DURACAO } from "./constantes";

export function isDemo() {
  return cookies().get(DEMO_COOKIE)?.value === "1";
}

export const USUARIO_DEMO = {
  id: "00000000-0000-4000-8000-000000000000",
  email: "demo@painel-de-leads.app",
  user_metadata: { nome: "Visitante" },
  app_metadata: {},
  aud: "authenticated",
  created_at: new Date(0).toISOString(),
} as User;
