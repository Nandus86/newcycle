"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";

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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MediaField } from "@/components/admin/media-field";
import { createPostAction } from "@/app/actions/posts/create-post";
import { updatePostAction } from "@/app/actions/posts/update-post";
import { useServerAction } from "@/hooks/use-server-action";
import type { Post } from "@/types/post";
import type { Media, MediaIncludes } from "@/types/media";
import { slugify } from "@/lib/utils";

const blogFormSchema = z.object({
  title: z.string().min(1, "Título é obrigatório").trim(),
  slug: z.string().min(1, "Slug é obrigatório").trim(),
  content: z.string().min(1, "Conteúdo é obrigatório").trim(),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
});

type BlogFormValues = z.infer<typeof blogFormSchema>;

interface BlogFormProps {
  initialData?: Post;
  postId?: string;
  readOnly?: boolean;
}

export function BlogForm({
  initialData,
  postId,
  readOnly = false,
}: BlogFormProps) {
  const router = useRouter();

  const { execute: createPost, isLoading: isCreating } = useServerAction(
    createPostAction,
    {
      onSuccess: () => {
        router.push("/admin/blog");
        router.refresh();
      },
    },
  );

  const { execute: updatePost, isLoading: isUpdating } = useServerAction(
    updatePostAction,
    {
      onSuccess: () => {
        router.push("/admin/blog");
        router.refresh();
      },
    },
  );

  const isSubmitting = isCreating || isUpdating;

  // Media state
  const [featuredImage, setFeaturedImage] = React.useState<
    Media | MediaIncludes | null
  >(initialData?.featuredImage || null);

  const form = useForm<BlogFormValues>({
    resolver: zodResolver(blogFormSchema),
    defaultValues: initialData
      ? {
          title: initialData.title,
          slug: initialData.slug,
          content: initialData.content,
          status: initialData.status,
          metaTitle: initialData.metaTitle || "",
          metaDescription: initialData.metaDescription || "",
        }
      : {
          title: "",
          slug: "",
          content: "",
          status: "DRAFT",
          metaTitle: "",
          metaDescription: "",
        },
  });

  const titleValue = form.watch("title");
  React.useEffect(() => {
    if (!initialData && titleValue) {
      const generatedSlug = slugify(titleValue);
      form.setValue("slug", generatedSlug);
    }
  }, [titleValue, initialData, form]);

  // Map fields to their respective tabs
  const tabFieldsMap = {
    basic: ["title", "slug", "content", "status"],
    seo: ["metaTitle", "metaDescription"],
    media: [],
  } as const;

  const hasTabErrors = (tabName: keyof typeof tabFieldsMap) => {
    const fields = tabFieldsMap[tabName];
    return fields.some(
      (field) => form.formState.errors[field as keyof BlogFormValues],
    );
  };

  const onSubmit = (data: BlogFormValues) => {
    const payload = {
      ...data,
      metaTitle: data.metaTitle || undefined,
      metaDescription: data.metaDescription || undefined,
      mediaId: featuredImage?.id ?? null,
    };

    if (postId) {
      updatePost({ id: postId, ...payload });
    } else {
      createPost(payload);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="mb-8 flex h-auto w-full flex-wrap md:grid md:grid-cols-3">
            <TabsTrigger value="basic" className="whitespace-nowrap">
              <span className="flex items-center gap-1.5">
                Básico
                {hasTabErrors("basic") && (
                  <AlertCircle className="text-destructive h-3.5 w-3.5" />
                )}
              </span>
            </TabsTrigger>
            <TabsTrigger value="seo" className="whitespace-nowrap">
              <span className="flex items-center gap-1.5">
                SEO
                {hasTabErrors("seo") && (
                  <AlertCircle className="text-destructive h-3.5 w-3.5" />
                )}
              </span>
            </TabsTrigger>
            <TabsTrigger value="media" className="whitespace-nowrap">
              <span className="flex items-center gap-1.5">
                Mídia
                {hasTabErrors("media") && (
                  <AlertCircle className="text-destructive h-3.5 w-3.5" />
                )}
              </span>
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Basic Information */}
          <TabsContent value="basic" className="space-y-6">
            <div className="flex flex-wrap gap-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem className="min-w-60 flex-1">
                    <FormLabel>
                      Título do post <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o título do post"
                        {...field}
                        disabled={isSubmitting || readOnly}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem className="min-w-60 flex-1">
                    <FormLabel>
                      Slug <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o slug do post"
                        {...field}
                        disabled={isSubmitting || readOnly}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Status <span className="text-red-600">*</span>
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isSubmitting || readOnly}
                  >
                    <FormControl className="w-full">
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="DRAFT">Rascunho</SelectItem>
                      <SelectItem value="PUBLISHED">Publicado</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Conteúdo <span className="text-red-600">*</span>
                  </FormLabel>
                  <FormControl>
                    <RichTextEditor
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Escreva o conteúdo do post..."
                      disabled={isSubmitting || readOnly}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>

          {/* Tab 2: SEO */}
          <TabsContent value="seo" className="space-y-6">
            <FormField
              control={form.control}
              name="metaTitle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Meta título</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Título para SEO (opcional)"
                      {...field}
                      disabled={isSubmitting || readOnly}
                    />
                  </FormControl>
                  <FormDescription>
                    {field.value?.length || 0}/60 caracteres recomendados
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="metaDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Meta descrição</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descrição para SEO (opcional)"
                      rows={4}
                      {...field}
                      disabled={isSubmitting || readOnly}
                    />
                  </FormControl>
                  <FormDescription>
                    {field.value?.length || 0}/160 caracteres recomendados
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>

          {/* Tab 3: Media */}
          <TabsContent value="media" className="space-y-6">
            <MediaField
              media={featuredImage}
              onMediaChange={setFeaturedImage}
              onMediaRemove={() => setFeaturedImage(null)}
              accept="image/*"
              label="Imagem de destaque (opcional)"
              disabled={isSubmitting || readOnly}
              acceptedTypes={["IMAGE"]}
            />
          </TabsContent>
        </Tabs>

        {!readOnly && (
          <div className="flex flex-wrap items-center justify-end gap-4">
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
              {postId ? "Atualizar Post" : "Criar Post"}
            </Button>
          </div>
        )}
        {readOnly && (
          <div className="flex flex-wrap items-center justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Voltar
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
}
