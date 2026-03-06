"use client";

import * as React from "react";
import { PartnerLogoForm } from "@/components/forms/partner-logo-form";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export default function CreatePartnerLogoPage() {
  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Logos de Parceiros", href: "/admin/partner-logos" },
            { label: "Nova Logo" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Nova Logo
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Selecione uma imagem, nomeie o parceiro e adicione um link opcional
          </Typography>
        </div>
      </Card>

      <PartnerLogoForm />
    </div>
  );
}
