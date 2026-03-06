import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Typography } from "@/components/ui/typography";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Página Não Encontrada - New Cycle Reabilitação",
  description:
    "A página que você está procurando não existe, foi removida ou movida para outro endereço.",
};

export default function NotFound() {
  return (
    <div className="p-6">
      <Card title="Página não encontrada" badge="Erro: 404" variant="error" />
      <main className="container-ryu flex flex-col items-center gap-8 py-16 text-center lg:py-32">
        <Typography variant="p" className="max-w-2xl">
          A página que você está procurando não existe, foi removida ou movida
          para outro endereço. Isso pode ter acontecido porque o link que você
          seguiu está quebrado, desatualizado ou você digitou o endereço
          incorretamente.
        </Typography>
        <Typography variant="p" className="max-w-2xl">
          Não se preocupe! Você pode voltar para a página inicial e encontrar o
          que precisa através do nosso menu de navegação ou entrar em contato
          conosco se precisar de ajuda.
        </Typography>
        <Button asChild size="lg" className="mt-4">
          <Link href="/">Voltar para a home</Link>
        </Button>
      </main>
    </div>
  );
}
