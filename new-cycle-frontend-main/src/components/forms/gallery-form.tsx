"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MediaField } from "@/components/admin/media-field";
import { createGalleryItemAction } from "@/app/actions/gallery/create-gallery-item";
import { updateGalleryItemAction } from "@/app/actions/gallery/update-gallery-item";
import { useServerAction } from "@/hooks/use-server-action";
import type { GalleryItem } from "@/types/gallery";
import type { Media } from "@/types/media";

const galleryItemFormSchema = z.object({
  name: z.string().min(1, "Nome obrigatório").max(255),
  mediaId: z.string().uuid("Selecione uma imagem"),
  link: z
    .string()
    .url("Link deve ser uma URL válida")
    .or(z.literal(""))
    .optional(),
});

type GalleryFormValues = z.infer<typeof galleryItemFormSchema>;

interface GalleryFormProps {
  initialData?: GalleryItem;
  galleryItemId?: string;
  readOnly?: boolean;
}

export function GalleryForm({
  initialData,
  galleryItemId,
  readOnly = false,
}: GalleryFormProps) {
  const router = useRouter();
  const [selectedMedia, setSelectedMedia] = React.useState<Media | null>(
    initialData?.media || null,
  );

  const canEditMedia = !initialData;

  const { execute: createGalleryItem, isLoading: isCreating } = useServerAction(
    createGalleryItemAction,
    {
      onSuccess: () => {
        router.push("/admin/gallery");
        router.refresh();
      },
    },
  );

  const { execute: updateGalleryItem, isLoading: isUpdating } = useServerAction(
    updateGalleryItemAction,
    {
      onSuccess: () => {
        router.push("/admin/gallery");
        router.refresh();
      },
    },
  );

  const isSubmitting = isCreating || isUpdating;

  const form = useForm<GalleryFormValues>({
    resolver: zodResolver(galleryItemFormSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          mediaId: initialData.mediaId,
          link: initialData.link || "",
        }
      : {
          name: "",
          mediaId: "",
          link: "",
        },
  });

  const handleMediaChange = (media: Media) => {
    if (!canEditMedia) return;
    setSelectedMedia(media);
    form.setValue("mediaId", media.id);
    form.clearErrors("mediaId");
  };

  const handleMediaRemove = () => {
    if (!canEditMedia) return;
    setSelectedMedia(null);
    form.setValue("mediaId", "");
  };

  const onSubmit = (data: GalleryFormValues) => {
    if (galleryItemId) {
      updateGalleryItem({
        id: galleryItemId,
        name: data.name,
        link: data.link || null,
      });
    } else {
      createGalleryItem({
        name: data.name,
        mediaId: data.mediaId,
        link: data.link || "",
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome da imagem</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex.: Sala de fisioterapia equipada"
                  {...field}
                  disabled={readOnly || isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="mediaId"
          render={() => (
            <FormItem>
              <FormControl>
                <MediaField
                  media={selectedMedia}
                  onMediaChange={handleMediaChange}
                  onMediaRemove={handleMediaRemove}
                  accept="image/*"
                  label="Imagem da galeria"
                  description={
                    canEditMedia
                      ? "Escolha uma imagem em alta qualidade para a vitrine da galeria."
                      : "A troca de imagem não é permitida após a criação. Delete e recrie para substituir."
                  }
                  disabled={readOnly || isSubmitting || !canEditMedia}
                  acceptedTypes={["IMAGE"]}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="link"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Link (opcional)</FormLabel>
              <FormControl>
                <Input
                  placeholder="https://exemplo.com"
                  {...field}
                  disabled={readOnly || isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {!readOnly && (
          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {galleryItemId ? "Salvar Alterações" : "Adicionar Imagem"}
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
}
