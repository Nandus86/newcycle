import { cache } from "react";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { CategoryProductsList } from "@/components/public/category-products-list";
import { getCategoryBySlugAction } from "@/app/actions/categories";
import { StructuredData } from "@/components/shared/structured-data";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";

interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams?: Promise<{
    page?: string;
  }>;
}

export const revalidate = 1800;

const getCategory = cache(async (slug: string) => {
  const categoryResponse = await getCategoryBySlugAction({ slug });

  if (!categoryResponse.success || !categoryResponse.data) {
    return null;
  }

  return categoryResponse.data;
});

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) {
    return createPageMetadata({
      title: "Categoria não Encontrada",
      description: "Essa categoria não está disponível.",
      path: `/categorias/${slug}`,
      noindex: true,
    });
  }

  return createPageMetadata({
    title: `Categoria: ${category.name}`,
    description: `Explore os equipamentos da categoria ${category.name} e descubra quais soluções atendem melhor às suas necessidades clínicas.`,
    path: `/categorias/${category.slug}`,
    keywords: [category.name, "categorias", "equipamentos de fisioterapia"],
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const { slug } = resolvedParams;
  const initialPage = getInitialPage(resolvedSearchParams?.page);

  const category = await getCategory(slug);

  if (!category) {
    return notFound();
  }

  return (
    <div className="p-6">
      <Card title={category.name} badge="Categoria" titleVariant="h1">
        <Typography
          variant="p"
          className="mx-auto mt-4 max-w-2xl text-center text-white lg:!text-lg"
        >
          Explore os equipamentos da categoria {category.name} e descubra quais
          soluções atendem melhor às suas necessidades clínicas.
        </Typography>
      </Card>

      <section className="container-ryu flex flex-col gap-8 py-16 lg:py-32">
        <CategoryProductsList
          categoryId={category.id}
          categoryName={category.name}
          initialPage={initialPage}
        />
      </section>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `Categoria ${category.name}`,
          description: `Equipamentos New Cycle da categoria ${category.name}`,
          url: absoluteUrl(`/categorias/${category.slug}`),
        }}
      />
    </div>
  );
}

function getInitialPage(pageParam?: string) {
  const parsedPage = Number.parseInt(pageParam || "", 10);
  return Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
}
