import { Lock } from "lucide-react";
import { DemoButton } from "@/components/layout/demo-button";
import { Logo } from "@/components/layout/logo";
import { LoginForm } from "@/components/layout/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-space-lg">
      <div className="relative w-full max-w-md overflow-hidden rounded-xl bg-surface-container-lowest p-space-lg shadow-sm sm:p-space-xl">
        <div className="pointer-events-none absolute -right-24 -top-24 h-48 w-48 rounded-full bg-primary-fixed/30 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-secondary-container/40 blur-2xl" />

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="mb-space-md flex h-12 w-12 items-center justify-center rounded-xl bg-surface-container shadow-sm">
            <Logo size={40} />
          </div>
          <span className="mb-space-sm inline-flex items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-0.5 text-label-sm text-on-surface-variant">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-container" />
            Workspace Privado
          </span>
          <h1 className="mb-space-xs text-headline-xl tracking-tight">
            Painel de Leads
          </h1>
          <p className="max-w-xs text-body-md text-on-surface-variant">
            Acesse sua prospecção de sites locais
          </p>
        </div>

        <LoginForm />

        <div className="relative z-10 mt-space-md flex flex-col gap-space-md">
          <div className="flex items-center gap-space-sm text-caption text-secondary">
            <span className="h-px flex-1 bg-surface-container" />
            ou
            <span className="h-px flex-1 bg-surface-container" />
          </div>
          <DemoButton />
        </div>

        <div className="relative z-10 mt-space-lg flex flex-col items-center gap-2 pt-space-md">
          <div className="h-px w-full bg-surface-container" />
          <div className="flex items-center gap-1.5 pt-space-xs text-caption text-secondary">
            <Lock size={14} />
            Uso pessoal e exclusivo
          </div>
        </div>
      </div>
    </main>
  );
}
