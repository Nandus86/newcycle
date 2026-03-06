import type { ReactNode } from "react";

import { FaleConoscoForm } from "@/components/forms/contact-us-form";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { envClient } from "@/lib/env.client";
import { Mail, Phone, Pin, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { StructuredData } from "@/components/shared/structured-data";
import { contactPageStructuredData, createPageMetadata } from "@/lib/seo";

type ContactChannel = {
  icon: LucideIcon;
  title: string;
  content: ReactNode;
};

export const metadata = createPageMetadata({
  title: "Fale com um Atendente",
  description:
    "Envie uma mensagem, ligue ou visite a sede da New Cycle para tirar dúvidas sobre equipamentos e projetos de reabilitação.",
  path: "/fale-conosco",
  keywords: [
    "contato new cycle",
    "whatsapp new cycle",
    "telefone new cycle",
    "endereço new cycle",
  ],
});

export default function FaleConoscoPage() {
  const whatsappHref = `https://wa.me/${envClient.NEXT_PUBLIC_WHATSAPP}?text=%22Oi,%20tudo%20bem?%20Vim%20pelo%20site%20da%20New%20Cycle.%20Preciso%20de%20ajuda,%20consegue%20me%20ajudar?%22`;

  const contactChannels: ContactChannel[] = [
    {
      icon: Mail,
      title: "Envie-nos um e-mail:",
      content: (
        <Link
          href="mailto:contato@newcyclereab.com.br"
          aria-label="Enviar email para contato@newcyclereab.com.br"
          className="hover:underline"
        >
          contato@newcyclereab.com.br
        </Link>
      ),
    },
    {
      icon: Phone,
      title: "Faça uma ligação:",
      content: (
        <Link
          target="_blank"
          rel="noopener noreferrer"
          href={whatsappHref}
          aria-label="Falar conosco via WhatsApp: (17) 99681-5322"
          className="hover:underline"
        >
          (17) 99681-5322
        </Link>
      ),
    },
    {
      icon: Pin,
      title: "Visite-nos:",
      content: (
        <span>
          Fazenda Marinheiro de Cima - Estr. Vicinal Camilo Sato, KM 2.7,
          Valentim Gentil - SP, 15523-899
        </span>
      ),
    },
  ];

  return (
    <>
      <section className="px-6 py-8">
        <Card title="Fale Conosco" badge="Contato" titleVariant="h1" />
      </section>

      <section
        aria-labelledby="contact-section-title"
        className="bg-linear-0 from-white via-sky-100 to-white px-6 py-16 lg:py-32"
      >
        <div className="container-ryu grid gap-10 rounded-2xl bg-white p-6 shadow-[0_0_3px_rgba(0,0,0,0.1)] md:grid-cols-2 md:p-8">
          <div className="flex flex-col gap-8">
            <Typography
              id="contact-section-title"
              variant="h2"
              className="font-semibold md:[&]:text-3xl"
            >
              Entre em contato conosco. Adoraríamos conversar.
            </Typography>

            <ul className="flex flex-col gap-6" aria-label="Canais de contato">
              {contactChannels.map(({ icon: Icon, title, content }) => (
                <li key={title} className="flex items-start gap-3">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-sky-50 shadow-inner shadow-sky-600/30">
                    <Icon className="size-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <Typography
                      variant="h3"
                      className="font-semibold [&]:text-base"
                    >
                      {title}
                    </Typography>
                    <Typography
                      variant="span"
                      className="text-sm break-all md:text-base"
                    >
                      {content}
                    </Typography>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <FaleConoscoForm />
        </div>
      </section>
      <StructuredData data={contactPageStructuredData()} />
    </>
  );
}
