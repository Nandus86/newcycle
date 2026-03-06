import { LoginForm } from "@/components/forms/login-form";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Lock } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Área de Acesso Interno - New Cycle Reabilitação",
  description:
    "Faça login para acessar a área administrativa do website e controlar os registros.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <>
      <div className="p-6">
        <Card title="New Cycle - Painel Administrativo" badge="Login" />
      </div>
      <div className="mx-auto flex max-w-lg flex-col gap-12 px-6 py-16 text-center lg:py-32">
        <div>
          <div className="mx-auto w-fit rounded-full border border-sky-600 p-6">
            <Lock className="size-6" />
          </div>
          <Typography variant="p" className="mt-6">
            Entre com a suas credencias e faça login no painel administrativo do
            website.
          </Typography>
        </div>
        <LoginForm />
      </div>
    </>
  );
}
