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
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SpecificationsManager } from "@/components/admin/specifications-manager";
import { MediaField } from "@/components/admin/media-field";
import { GalleryField } from "@/components/admin/gallery-field";
import { createProductAction } from "@/app/actions/products/create-product";
import { updateProductAction } from "@/app/actions/products/update-product";
import { useServerAction } from "@/hooks/use-server-action";
import { listCategoriesAction } from "@/app/actions/categories";
import type { ProductCategory } from "@/types/category";
import type { Product } from "@/types/product";
import type { Media, MediaIncludes } from "@/types/media";
import type { SpecificationFormItem } from "@/types/specification";
import { slugify } from "@/lib/utils";

const productFormSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").trim(),
  slug: z.string().min(1, "Slug é obrigatório").trim(),
  description: z.string().min(1, "Descrição é obrigatória").trim(),
  shortDescription: z.string().min(1, "Descrição curta é obrigatória").trim(),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  isFeatured: z.boolean(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  categoryId: z.string().optional(),
  specifications: z
    .array(
      z.object({
        key: z.string().min(1, "Chave é obrigatória"),
        value: z.string().min(1, "Valor é obrigatório"),
        order: z.number().int().optional(),
      }),
    )
    .optional(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

interface ProductFormProps {
  initialData?: Product;
  productId?: string;
  readOnly?: boolean;
}

export function ProductForm({
  initialData,
  productId,
  readOnly = false,
}: ProductFormProps) {
  const router = useRouter();

  const { execute: createProduct, isLoading: isCreating } = useServerAction(
    createProductAction,
    {
      onSuccess: () => {
        router.push("/admin/products");
        router.refresh();
      },
    },
  );

  const { execute: updateProduct, isLoading: isUpdating } = useServerAction(
    updateProductAction,
    {
      onSuccess: () => {
        router.push("/admin/products");
        router.refresh();
      },
    },
  );

  const isSubmitting = isCreating || isUpdating;

  // Media states
  const [featuredImage, setFeaturedImage] = React.useState<
    Media | MediaIncludes | null
  >(initialData?.featuredImage || null);
  const [video, setVideo] = React.useState<Media | MediaIncludes | null>(
    initialData?.video || null,
  );
  const [gallery, setGallery] = React.useState<(Media | MediaIncludes)[]>(
    initialData?.gallery || [],
  );
  const initialSpecifications = React.useMemo<SpecificationFormItem[]>(() => {
    if (!initialData?.specifications) {
      return [];
    }

    return [...initialData.specifications]
      .sort((a, b) => {
        const orderA = a.order ?? 0;
        const orderB = b.order ?? 0;
        return orderA - orderB;
      })
      .map((spec) => ({
        ...spec,
        order: spec.order ?? undefined,
      }));
  }, [initialData?.specifications]);

  // Search categories function for SearchableSelect
  const handleCategorySearch = React.useCallback(
    async (query: string): Promise<ProductCategory[]> => {
      try {
        const response = await listCategoriesAction({
          name: query,
          take: 15,
        });

        if (response.success && response.data) {
          return response.data.productCategories;
        }

        return [];
      } catch (error) {
        console.error("Error searching categories:", error);
        return [];
      }
    },
    [],
  );

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          slug: initialData.slug,
          description: initialData.description,
          shortDescription: initialData.shortDescription,
          status: initialData.status,
          isFeatured: initialData.isFeatured,
          metaTitle: initialData.metaTitle || "",
          metaDescription: initialData.metaDescription || "",
          categoryId: initialData.category?.id || "",
          specifications: initialSpecifications,
        }
      : {
          name: "",
          slug: "",
          description: "",
          shortDescription: "",
          status: "DRAFT",
          isFeatured: false,
          metaTitle: "",
          metaDescription: "",
          categoryId: "",
          specifications: [],
        },
  });

  const nameValue = form.watch("name");
  React.useEffect(() => {
    if (!initialData && nameValue) {
      const generatedSlug = slugify(nameValue);
      form.setValue("slug", generatedSlug);
    }
  }, [nameValue, initialData, form]);

  // Map fields to their respective tabs
  const tabFieldsMap = {
    basic: [
      "name",
      "slug",
      "description",
      "shortDescription",
      "categoryId",
      "status",
      "isFeatured",
    ],
    seo: ["metaTitle", "metaDescription"],
    media: [],
    specs: ["specifications"],
  } as const;

  const hasTabErrors = (tabName: keyof typeof tabFieldsMap) => {
    const fields = tabFieldsMap[tabName];
    return fields.some(
      (field) => form.formState.errors[field as keyof ProductFormValues],
    );
  };

  const hasInitialFeaturedImage = Boolean(initialData?.featuredImage);
  const hasInitialVideo = Boolean(initialData?.video);

  const onSubmit = (data: ProductFormValues) => {
    const validSpecifications = (data.specifications || [])
      .filter((spec) => spec.key.trim() && spec.value.trim())
      .sort((a, b) => {
        const orderA = a.order ?? Number.MAX_SAFE_INTEGER;
        const orderB = b.order ?? Number.MAX_SAFE_INTEGER;
        return orderA - orderB;
      })
      .map((spec, index) => ({
        ...spec,
        order: index,
      }));

    const featuredImageId =
      featuredImage?.id ??
      (hasInitialFeaturedImage && !featuredImage ? null : undefined);
    const videoId = video?.id ?? (hasInitialVideo && !video ? null : undefined);

    const payload = {
      ...data,
      specifications: validSpecifications,
      categoryId: data.categoryId || null,
      metaTitle: data.metaTitle || undefined,
      metaDescription: data.metaDescription || undefined,
      featuredImageId,
      videoId,
      galleryIds: gallery.map((media) => media.id),
    };

    if (productId) {
      updateProduct({ id: productId, ...payload });
    } else {
      createProduct(payload);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="mb-8 flex h-auto w-full flex-wrap md:grid md:grid-cols-4">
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
                Mídias
                {hasTabErrors("media") && (
                  <AlertCircle className="text-destructive h-3.5 w-3.5" />
                )}
              </span>
            </TabsTrigger>
            <TabsTrigger value="specs" className="whitespace-nowrap">
              <span className="flex items-center gap-1.5">
                Especificações
                {hasTabErrors("specs") && (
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
                name="name"
                render={({ field }) => (
                  <FormItem className="min-w-60 flex-1">
                    <FormLabel>
                      Nome do produto <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o nome do produto"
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
                        placeholder="Digite o slug do produto"
                        {...field}
                        disabled={isSubmitting || readOnly}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex flex-wrap gap-4">
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem className="min-w-[200px] flex-1">
                    <FormLabel>Categoria</FormLabel>
                    <FormControl>
                      <SearchableSelect<ProductCategory>
                        value={field.value || ""}
                        onChange={field.onChange}
                        onSearch={handleCategorySearch}
                        getOptionValue={(category) => category.id}
                        getOptionLabel={(category) => category.name}
                        placeholder="Selecione uma categoria"
                        searchPlaceholder="Buscar categoria..."
                        emptyMessage="Nenhuma categoria encontrada"
                        disabled={isSubmitting || readOnly}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="min-w-[200px] flex-1">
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
                name="isFeatured"
                render={({ field }) => (
                  <FormItem className="min-w-[200px] flex-1">
                    <FormLabel>
                      Destaque <span className="text-red-600">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={(value) =>
                        field.onChange(value === "true")
                      }
                      value={field.value ? "true" : "false"}
                      disabled={isSubmitting || readOnly}
                    >
                      <FormControl className="w-full">
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="false">Não</SelectItem>
                        <SelectItem value="true">Sim</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="shortDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Descrição curta <span className="text-red-600">*</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descrição curta"
                      className="min-h-32"
                      rows={6}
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
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Descrição <span className="text-red-600">*</span>
                  </FormLabel>
                  <FormControl>
                    <RichTextEditor
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Descrição completa do produto..."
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
                  <FormLabel>Meta Título</FormLabel>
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
                  <FormLabel>Meta Descrição</FormLabel>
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
              label="Imagem de destaque"
              disabled={isSubmitting || readOnly}
              acceptedTypes={["IMAGE"]}
            />

            <div className="border-t border-zinc-200 pt-6">
              <MediaField
                media={video}
                onMediaChange={setVideo}
                onMediaRemove={() => setVideo(null)}
                accept="video/*"
                label="Vídeo do produto"
                disabled={isSubmitting || readOnly}
                acceptedTypes={["VIDEO"]}
              />
            </div>

            <div className="border-t border-zinc-200 pt-6">
              <GalleryField
                medias={gallery}
                onMediasChange={setGallery}
                onMediaRemove={(index) => {
                  const newGallery = gallery.filter((_, i) => i !== index);
                  setGallery(newGallery);
                }}
                disabled={isSubmitting || readOnly}
                label="Galeria de imagens"
                description=""
                accept="image/*"
                acceptedTypes={["IMAGE"]}
              />
            </div>
          </TabsContent>

          {/* Tab 4: Specifications */}
          <TabsContent value="specs" className="space-y-6">
            <FormField
              control={form.control}
              name="specifications"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Especificações técnicas</FormLabel>
                  <FormControl>
                    <SpecificationsManager
                      specifications={field.value || []}
                      onChange={field.onChange}
                      disabled={isSubmitting || readOnly}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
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
              {productId ? "Atualizar Produto" : "Criar Produto"}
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
