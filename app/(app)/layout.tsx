import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { LogoutButton } from "@/components/layout/logout-button";
import { BottomNav, SidebarLinks } from "@/components/layout/nav-links";
import { isDemo } from "@/lib/demo/sessao";
import { getUsuario } from "@/lib/queries";
import { iniciais } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUsuario();
  if (!user) redirect("/login");
  const demo = isDemo();

  const email = user.email ?? "";
  const nome =
    (user.user_metadata?.nome as string | undefined) ??
    email.split("@")[0] ??
    "Usuário";

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar (desktop) */}
      <aside className="fixed left-0 top-0 z-50 hidden h-full w-64 flex-col justify-between bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] lg:flex">
        <div className="flex flex-col">
          <div className="flex h-16 items-center gap-space-sm px-space-md">
            <Logo />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-headline-md font-bold tracking-tight">
                Painel de Leads
              </span>
              <span className="truncate text-caption text-secondary">
                Prospecção de sites
              </span>
            </div>
          </div>
          <SidebarLinks />
        </div>
        <div className="m-space-sm flex flex-col gap-space-sm rounded-xl bg-surface-container-low p-space-sm">
          <div className="flex items-center gap-space-sm">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-container text-label-md font-semibold text-on-primary">
              {iniciais(nome)}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-label-md font-medium capitalize">
                {nome}
              </span>
              <span className="truncate text-caption text-secondary">
                {email}
              </span>
            </div>
          </div>
          <div className="flex justify-end">
            <LogoutButton />
          </div>
        </div>
      </aside>

      {/* Topbar mobile */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-surface-container-lowest/90 px-space-md shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur lg:hidden">
        <div className="flex items-center gap-space-sm">
          <Logo size={28} />
          <span className="text-headline-md font-semibold">Painel de Leads</span>
        </div>
        <LogoutButton mostrarTexto={false} className="h-9 w-9 justify-center" />
      </header>

      <main className="px-space-md pb-28 pt-space-xs lg:ml-64 lg:px-margin lg:pb-space-xl">
        <div className="mx-auto w-full max-w-[1400px]">
          {demo && (
            <div
              role="status"
              className="mt-space-md flex flex-col gap-space-sm rounded-xl bg-primary-fixed px-space-md py-space-sm text-body-sm text-on-primary-fixed sm:flex-row sm:items-center sm:justify-between"
            >
              <span>
                <strong className="font-semibold">Modo demonstração.</strong>{" "}
                Os dados são fictícios e nenhuma alteração é salva.
              </span>
              <LogoutButton
                texto="Sair da demonstração"
                className="self-start text-on-primary-fixed sm:self-auto"
              />
            </div>
          )}
          {children}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
