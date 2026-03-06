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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MediaField } from "@/components/admin/media-field";
import { createBannerAction } from "@/app/actions/banners/create-banner";
import { updateBannerAction } from "@/app/actions/banners/update-banner";
import { useServerAction } from "@/hooks/use-server-action";
import type { Banner } from "@/types/banner";
import type { Media } from "@/types/media";

const bannerFormSchema = z.object({
  mediaId: z.string().uuid("Selecione uma imagem"),
  link: z
    .string()
    .url("Link deve ser uma URL válida")
    .or(z.literal(""))
    .optional(),
});

type BannerFormValues = z.infer<typeof bannerFormSchema>;

interface BannerFormProps {
  initialData?: Banner;
  bannerId?: string;
  readOnly?: boolean;
}

export function BannerForm({
  initialData,
  bannerId,
  readOnly = false,
}: BannerFormProps) {
  const router = useRouter();
  const [selectedMedia, setSelectedMedia] = React.useState<Media | null>(
    initialData?.media || null,
  );

  const { execute: createBanner, isLoading: isCreating } = useServerAction(
    createBannerAction,
    {
      onSuccess: () => {
        router.push("/admin/banners");
        router.refresh();
      },
    },
  );

  const { execute: updateBanner, isLoading: isUpdating } = useServerAction(
    updateBannerAction,
    {
      onSuccess: () => {
        router.push("/admin/banners");
        router.refresh();
      },
    },
  );

  const isSubmitting = isCreating || isUpdating;

  const form = useForm<BannerFormValues>({
    resolver: zodResolver(bannerFormSchema),
    defaultValues: initialData
      ? {
          mediaId: initialData.mediaId,
          link: initialData.link || "",
        }
      : {
          mediaId: "",
          link: "",
        },
  });

  const handleMediaChange = (media: Media) => {
    setSelectedMedia(media);
    form.setValue("mediaId", media.id);
    form.clearErrors("mediaId");
  };

  const handleMediaRemove = () => {
    setSelectedMedia(null);
    form.setValue("mediaId", "");
  };

  const onSubmit = (data: BannerFormValues) => {
    if (bannerId) {
      updateBanner({ id: bannerId, link: data.link || null });
    } else {
      createBanner({
        mediaId: data.mediaId,
        link: data.link || "",
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Media Selection */}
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
                  label="Imagem do banner"
                  disabled={readOnly || isSubmitting}
                  acceptedTypes={["IMAGE", "VIDEO"]}
                />
              </FormControl>
              <FormDescription>
                Resolução recomendada: 1920x1080 | Formato recomendado: webp ou
                mp4
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Link Field */}
        <FormField
          control={form.control}
          name="link"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Link</FormLabel>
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

        {/* Actions */}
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
              {bannerId ? "Salvar Alterações" : "Criar Banner"}
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
}
