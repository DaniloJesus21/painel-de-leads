"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_COOKIE, isDemo } from "@/lib/demo/sessao";
import { createClient } from "@/lib/supabase/server";

export async function sair() {
  if (isDemo()) {
    cookies().delete(DEMO_COOKIE);
    redirect("/login");
  }
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
