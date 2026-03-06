"use client";

import * as React from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ContactForm } from "@/components/forms/contact-form";
import { getContactAction } from "@/app/actions/contacts";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Loader2 } from "lucide-react";
import type { Contact } from "@/types/contact";

interface EditContactPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditContactPage({ params }: EditContactPageProps) {
  const router = useRouter();
  const [contact, setContact] = React.useState<Contact | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [contactId, setContactId] = React.useState<string>("");

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const resolvedParams = await params;
        setContactId(resolvedParams.id);

        const contactResponse = await getContactAction({
          id: resolvedParams.id,
        });

        if (contactResponse.success && contactResponse.data) {
          setContact(contactResponse.data);
        } else {
          console.error("Erro ao carregar contato:", contactResponse);
          toast.error(contactResponse.message || "Erro ao carregar contato");
          router.push("/admin/contacts");
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        toast.error("Erro ao carregar dados");
        router.push("/admin/contacts");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [params, router]);

  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Contatos", href: "/admin/contacts" },
            {
              label: contact?.name || "...",
              href: contact ? `/admin/contacts/${contactId}` : undefined,
            },
            { label: "Editar" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Editar Contato
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Atualize as informações do contato{" "}
            <strong>{contact?.name || "Carregando..."}</strong>
          </Typography>
        </div>
      </Card>

      {isLoading || !contact ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <ContactForm initialData={contact} contactId={contactId} />
      )}
    </div>
  );
}
