"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, Mail, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [senha, setSenha] = React.useState("");
  const [ver, setVer] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);
  const [carregando, setCarregando] = React.useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: senha,
    });
    if (error) {
      setErro("E-mail ou senha incorretos.");
      setCarregando(false);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  const campo =
    "h-11 w-full rounded-lg bg-surface-container-low pl-10 pr-3 text-body-md text-on-surface outline-none ring-1 ring-transparent transition placeholder:text-secondary focus:bg-surface-container-lowest focus:ring-primary-container";

  return (
    <form
      onSubmit={entrar}
      className="relative z-10 mt-space-lg flex flex-col gap-space-md"
    >
      <label className="flex flex-col gap-1.5 text-left">
        <span className="text-label-md">E-mail de acesso</span>
        <span className="relative flex items-center">
          <Mail
            size={18}
            className="pointer-events-none absolute left-3 text-secondary"
          />
          <input
            className={campo}
            type="email"
            autoComplete="email"
            required
            placeholder="seu.email@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </span>
      </label>

      <label className="flex flex-col gap-1.5 text-left">
        <span className="text-label-md">Senha</span>
        <span className="relative flex items-center">
          <Lock
            size={18}
            className="pointer-events-none absolute left-3 text-secondary"
          />
          <input
            className={`${campo} pr-10`}
            type={ver ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="••••••••••••"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
          <button
            type="button"
            aria-label="Alternar visibilidade da senha"
            onClick={() => setVer((v) => !v)}
            className="absolute right-2 rounded-md p-1.5 text-secondary transition-colors hover:text-on-surface"
          >
            {ver ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
        </span>
      </label>

      {erro && (
        <p role="alert" className="text-body-sm text-error">
          {erro}
        </p>
      )}

      <Button type="submit" className="h-11 w-full" disabled={carregando}>
        {carregando ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <>
            Entrar no Painel
            <ArrowRight size={18} />
          </>
        )}
      </Button>
    </form>
  );
}
