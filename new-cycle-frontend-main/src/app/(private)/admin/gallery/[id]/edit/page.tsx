"use client";

import * as React from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { GalleryForm } from "@/components/forms/gallery-form";
import { getGalleryItemAction } from "@/app/actions/gallery";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Loader2 } from "lucide-react";
import type { GalleryItem } from "@/types/gallery";

interface EditGalleryItemPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditGalleryItemPage({
  params,
}: EditGalleryItemPageProps) {
  const router = useRouter();
  const [galleryItem, setGalleryItem] = React.useState<GalleryItem | null>(
    null,
  );
  const [isLoading, setIsLoading] = React.useState(true);
  const [galleryItemId, setGalleryItemId] = React.useState<string>("");

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const resolvedParams = await params;
        setGalleryItemId(resolvedParams.id);

        const galleryItemResponse = await getGalleryItemAction({
          id: resolvedParams.id,
        });

        if (galleryItemResponse.success && galleryItemResponse.data) {
          setGalleryItem(galleryItemResponse.data);
        } else {
          console.error("Erro ao carregar imagem:", galleryItemResponse);
          toast.error(
            galleryItemResponse.message || "Erro ao carregar imagem da galeria",
          );
          router.push("/admin/gallery");
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        toast.error("Erro ao carregar dados");
        router.push("/admin/gallery");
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
            { label: "Galeria", href: "/admin/gallery" },
            { label: "Editar" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Editar Imagem
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Ajuste o nome ou link da imagem{" "}
            <strong>{galleryItem?.name || "Carregando..."}</strong>
          </Typography>
        </div>
      </Card>

      {isLoading || !galleryItem ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <GalleryForm initialData={galleryItem} galleryItemId={galleryItemId} />
      )}
    </div>
  );
}
