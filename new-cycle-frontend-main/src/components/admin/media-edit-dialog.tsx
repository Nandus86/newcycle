"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import Image from "next/image";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { updateMediaAction } from "@/app/actions/medias/update-media";
import { useServerAction } from "@/hooks/use-server-action";
import { toast } from "sonner";
import { Media } from "@/types/media";
import { Avatar } from "@/components/ui/avatar";
import { getMediaTypeIcon } from "@/lib/media/utils";

const formSchema = z.object({
  title: z.string().min(1, "Título é obrigatório").max(255),
  description: z.string().optional(),
  altText: z.string().optional(),
  width: z.string().optional(),
  height: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface MediaEditDialogProps {
  media: Media | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (media: Media) => void;
}

export function MediaEditDialog({
  media,
  open,
  onOpenChange,
  onSuccess,
}: MediaEditDialogProps) {
  const { execute: updateMedia, isLoading: isSubmitting } = useServerAction(
    updateMediaAction,
    {
      onSuccess: (data) => {
        if (data) {
          onSuccess?.(data);
        }
        onOpenChange(false);
      },
    },
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      altText: "",
      width: "",
      height: "",
    },
  });

  React.useEffect(() => {
    if (media) {
      form.reset({
        title: media.title || "",
        description: media.description || "",
        altText: media.altText || "",
        width: media.width ? String(media.width) : "",
        height: media.height ? String(media.height) : "",
      });
    }
  }, [media, form]);

  const onSubmit = (values: FormValues, event?: React.BaseSyntheticEvent) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (!media) return;

    const width = values.width ? Number(values.width) : undefined;
    const height = values.height ? Number(values.height) : undefined;

    if (width !== undefined && (!Number.isInteger(width) || width <= 0)) {
      toast.error("Largura deve ser um número inteiro positivo");
      return;
    }

    if (height !== undefined && (!Number.isInteger(height) || height <= 0)) {
      toast.error("Altura deve ser um número inteiro positivo");
      return;
    }

    updateMedia({
      id: media.id,
      title: values.title,
      description: values.description || undefined,
      altText: values.altText || undefined,
      width,
      height,
    });
  };

  const handleClose = () => {
    if (!isSubmitting) {
      form.reset();
      onOpenChange(false);
    }
  };

  if (!media) return null;

  const MediaIcon = getMediaTypeIcon(media.type);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar Mídia</DialogTitle>
          <DialogDescription>
            Atualize as informações da mídia
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Preview da Mídia */}
          <div className="flex items-center gap-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
            {media.type === "IMAGE" && media.url ? (
              <Avatar className="flex size-20 items-center justify-center overflow-hidden border border-zinc-200 bg-zinc-100">
                <Image
                  src={media.url}
                  alt={media.altText || media.filename}
                  width={80}
                  height={80}
                  className="object-cover"
                />
              </Avatar>
            ) : (
              <Avatar className="flex size-20 items-center justify-center border border-zinc-200 bg-zinc-100">
                <MediaIcon className="size-10 text-purple-800" />
              </Avatar>
            )}

            <div className="flex-1">
              <p className="font-medium">{media.filename}</p>
              <p className="text-sm text-zinc-500">
                {media.type} • {media.mimeType}
              </p>
            </div>
          </div>

          {/* Formulário */}
          <Form {...form}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                form.handleSubmit(onSubmit)(e);
              }}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Título <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o título da mídia"
                        {...field}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Digite uma descrição para a mídia"
                        rows={3}
                        {...field}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {media.type === "IMAGE" && (
                <FormField
                  control={form.control}
                  name="altText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Texto Alternativo</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Descrição da imagem para acessibilidade"
                          {...field}
                          disabled={isSubmitting}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Dimensões */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="width"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Largura (px)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Auto"
                          {...field}
                          disabled={isSubmitting}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="height"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Altura (px)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Auto"
                          {...field}
                          disabled={isSubmitting}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  disabled={isSubmitting}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Salvar alterações
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
