"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Typography } from "@/components/ui/typography";

export default function NotFoundAdmin() {
  return (
    <>
      <Card title="Página não encontrada" badge="Erro: 404" variant="error" />
      <div className="container-ryu flex flex-col items-center gap-8 py-16 text-center lg:py-32">
        <Typography variant="p">
          A página que você está procurando não existe, foi removida ou movida
          para outro endereço. Isso pode ter acontecido porque o link que você
          seguiu está quebrado, desatualizado ou você digitou o endereço
          incorretamente.
        </Typography>
        <div className="flex items-center gap-4">
          <Button asChild size="lg" className="mt-4" variant="outline">
            <Link href="/admin">Voltar para o dashboard</Link>
          </Button>
          <Button asChild size="lg" className="mt-4">
            <Link href="/">Ir para o site</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
