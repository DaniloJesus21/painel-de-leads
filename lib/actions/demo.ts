"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_COOKIE, DEMO_DURACAO } from "@/lib/demo/sessao";

/** Entra no modo demonstração: dados fictícios, nenhuma alteração é salva. */
export async function entrarDemo() {
  cookies().set(DEMO_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DEMO_DURACAO,
  });
  redirect("/");
}
