"use client";

import { GalleryForm } from "@/components/forms/gallery-form";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export default function CreateGalleryItemPage() {
  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Galeria", href: "/admin/gallery" },
            { label: "Nova Imagem" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Nova Imagem
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Selecione uma mídia, nomeie o item e adicione um link opcional
          </Typography>
        </div>
      </Card>

      <GalleryForm />
    </div>
  );
}
