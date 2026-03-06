"use client";

import * as React from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { CategoryForm } from "@/components/forms/category-form";
import { getCategoryAction } from "@/app/actions/categories";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Loader2 } from "lucide-react";
import type { ProductCategory } from "@/types/category";

interface EditCategoryPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditCategoryPage({ params }: EditCategoryPageProps) {
  const router = useRouter();
  const [category, setCategory] = React.useState<ProductCategory | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [categoryId, setCategoryId] = React.useState<string>("");

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const resolvedParams = await params;
        setCategoryId(resolvedParams.id);

        const categoryResponse = await getCategoryAction({
          id: resolvedParams.id,
        });

        if (categoryResponse.success && categoryResponse.data) {
          setCategory(categoryResponse.data);
        } else {
          console.error("Erro ao carregar categoria:", categoryResponse);
          toast.error(categoryResponse.message || "Erro ao carregar categoria");
          router.push("/admin/categories");
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        toast.error("Erro ao carregar dados");
        router.push("/admin/categories");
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
            { label: "Categorias", href: "/admin/categories" },
            {
              label: category?.name || "...",
              href: category ? `/admin/categories/${categoryId}` : undefined,
            },
            { label: "Editar" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Editar Categoria
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Atualize as informações da categoria{" "}
            <strong>{category?.name || "Carregando..."}</strong>
          </Typography>
        </div>
      </Card>

      {isLoading || !category ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <CategoryForm initialData={category} categoryId={categoryId} />
      )}
    </div>
  );
}
