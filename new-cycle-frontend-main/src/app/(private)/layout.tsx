import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DesktopSidebar } from "@/components/admin/desktop-sidebar";
import { MobileSidebar } from "@/components/admin/mobile-sidebar";
import { getCurrentUserAction } from "@/app/actions/auth";
import { hasAuthToken } from "@/lib/api/jwt-auth";

export const metadata: Metadata = {
  title: "Painel Administrativo - New Cycle Reabilitação",
  description:
    "Este painel é usado para a administração do site New Cycle e não pode ser acessado pro quem não faça parte da equipe da empresa.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PrivateLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hasToken = await hasAuthToken();

  if (!hasToken) {
    redirect("/");
  }

  const result = await getCurrentUserAction();

  if (!result.success || !result.data) {
    redirect("/api/auth/invalidate");
  }

  return (
    <div className="flex min-h-screen w-full items-stretch">
      <DesktopSidebar user={result.data} />

      <div className="flex min-h-screen w-full flex-1 flex-col overflow-x-hidden">
        <header className="bg-background sticky top-0 z-10 flex h-16 items-center gap-4 border-b px-4 lg:hidden">
          <MobileSidebar user={result.data} />
          <h1 className="text-lg font-semibold">New Cycle - Admin</h1>
        </header>

        <main className="flex-1 overflow-x-hidden p-6">{children}</main>
      </div>
    </div>
  );
}
