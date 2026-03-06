"use client";

import * as React from "react";
import { ContactForm } from "@/components/forms/contact-form";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export default function CreateContactPage() {
  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Contatos", href: "/admin/contacts" },
            { label: "Novo Contato" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Novo Contato
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Preencha as informações abaixo para criar um novo contato
          </Typography>
        </div>
      </Card>

      <ContactForm />
    </div>
  );
}
