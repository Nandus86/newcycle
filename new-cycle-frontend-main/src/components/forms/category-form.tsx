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
import { createCategoryAction } from "@/app/actions/categories/create-category";
import { updateCategoryAction } from "@/app/actions/categories/update-category";
import { useServerAction } from "@/hooks/use-server-action";
import type { ProductCategory } from "@/types/category";
import { slugify } from "@/lib/utils";

const categoryFormSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").trim(),
  slug: z.string().min(1, "Slug é obrigatório").trim(),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

interface CategoryFormProps {
  initialData?: ProductCategory;
  categoryId?: string;
  readOnly?: boolean;
}

export function CategoryForm({
  initialData,
  categoryId,
  readOnly = false,
}: CategoryFormProps) {
  const router = useRouter();

  const { execute: createCategory, isLoading: isCreating } = useServerAction(
    createCategoryAction,
    {
      onSuccess: () => {
        router.push("/admin/categories");
        router.refresh();
      },
    },
  );

  const { execute: updateCategory, isLoading: isUpdating } = useServerAction(
    updateCategoryAction,
    {
      onSuccess: () => {
        router.push("/admin/categories");
        router.refresh();
      },
    },
  );

  const isSubmitting = isCreating || isUpdating;

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: initialData
      ? {
          name: initialData.name,
          slug: initialData.slug,
        }
      : {
          name: "",
          slug: "",
        },
  });

  const nameValue = form.watch("name");
  React.useEffect(() => {
    if (!initialData && nameValue) {
      const generatedSlug = slugify(nameValue);
      form.setValue("slug", generatedSlug);
    }
  }, [nameValue, initialData, form]);

  const onSubmit = (data: CategoryFormValues) => {
    if (categoryId) {
      updateCategory({ id: categoryId, ...data });
    } else {
      createCategory(data);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Nome da categoria <span className="text-red-600">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Digite o nome da categoria"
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
            <FormItem>
              <FormLabel>
                Slug <span className="text-red-600">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="slug-da-categoria"
                  {...field}
                  disabled={isSubmitting || readOnly}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {!readOnly && (
          <div className="flex flex-wrap items-center justify-end gap-4 pt-4">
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
              {categoryId ? "Atualizar Categoria" : "Criar Categoria"}
            </Button>
          </div>
        )}
        {readOnly && (
          <div className="flex flex-wrap items-center justify-end gap-4 pt-4">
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
