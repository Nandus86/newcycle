"use client";

import * as React from "react";
import { QuoteForm } from "@/components/forms/quote-form";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export default function CreateQuotePage() {
  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Cotações", href: "/admin/quotes" },
            { label: "Nova Cotação" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Nova Cotação
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Preencha as informações abaixo para criar uma nova cotação
          </Typography>
        </div>
      </Card>

      <QuoteForm />
    </div>
  );
}
