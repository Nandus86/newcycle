"use client";

import * as React from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ProductForm } from "@/components/forms/product-form";
import { getProductAction } from "@/app/actions/products";
import { listSpecificationsAction } from "@/app/actions/specifications";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Loader2 } from "lucide-react";
import type { Product } from "@/types/product";
import type { ProductSpecification } from "@/types/specification";

interface ProductDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const router = useRouter();
  const [product, setProduct] = React.useState<Product | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [productId, setProductId] = React.useState<string>("");

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        // Await params to get the id
        const resolvedParams = await params;
        setProductId(resolvedParams.id);

        // Fetch product and specifications in parallel
        const [productResponse, specificationsResponse] = await Promise.all([
          getProductAction({ id: resolvedParams.id }),
          listSpecificationsAction({
            productId: resolvedParams.id,
            take: 100,
            orderByOrder: "asc",
          }),
        ]);

        if (productResponse.success && productResponse.data) {
          const productData = productResponse.data;

          // Transform specifications from API format to form format
          if (specificationsResponse.success && specificationsResponse.data) {
            const formattedSpecs = [
              ...specificationsResponse.data.productSpecifications,
            ]
              .sort(
                (a: ProductSpecification, b: ProductSpecification) =>
                  (a.order ?? 0) - (b.order ?? 0),
              )
              .map((spec: ProductSpecification) => ({
                key: spec.key,
                value: spec.value,
                order: spec.order,
              }));
            // Add specifications to product data
            productData.specifications = formattedSpecs;
          }

          setProduct(productData);
        } else {
          console.error("Erro ao carregar produto:", productResponse);
          toast.error(productResponse.message || "Erro ao carregar produto");
          router.push("/admin/products");
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        toast.error("Erro ao carregar dados");
        router.push("/admin/products");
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
            { label: "Produtos", href: "/admin/products" },
            { label: product?.name || "..." },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Detalhes do Produto
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Visualização completa das informações do produto{" "}
            <strong>{product?.name || "Carregando..."}</strong>
          </Typography>
        </div>
      </Card>

      {isLoading || !product ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <ProductForm
          initialData={product}
          productId={productId}
          readOnly={true}
        />
      )}
    </div>
  );
}
