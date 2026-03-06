import { listProductsAction } from "@/app/actions/products";
import { ProductsPageClient } from "./products-client";
import { StructuredData } from "@/components/shared/structured-data";
import {
  absoluteUrl,
  createPageMetadata,
  productCollectionStructuredData,
} from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Catálogo de Equipamentos de Fisioterapia",
  description:
    "Conheça os equipamentos New Cycle para clínicas e hospitais: plataformas, recursos neurológicos, pediatria e soluções completas de reabilitação.",
  path: "/produtos",
  keywords: [
    "catálogo de fisioterapia",
    "equipamentos profissionais",
    "novo ciclo produtos",
    "equipamentos de reabilitação neurológica",
  ],
});

interface ProdutosPageProps {
  searchParams?: Promise<{
    page?: string;
  }>;
}

export default async function ProdutosPage({
  searchParams,
}: ProdutosPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const initialPage = getInitialPage(resolvedSearchParams?.page);
  const productsResponse = await listProductsAction({
    status: "PUBLISHED",
    take: 12,
  });

  const products = productsResponse.success
    ? (productsResponse.data?.products ?? [])
    : [];

  return (
    <>
      <ProductsPageClient initialPage={initialPage} />
      <StructuredData
        data={productCollectionStructuredData(
          products,
          absoluteUrl("/produtos"),
        )}
      />
    </>
  );
}

function getInitialPage(pageParam?: string) {
  const parsedPage = Number.parseInt(pageParam || "", 10);
  return Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
}
