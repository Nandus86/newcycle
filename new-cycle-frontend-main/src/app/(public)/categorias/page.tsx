import Link from "next/link";
import { ArrowUpRight, Boxes } from "lucide-react";
import { listCategoriesAction } from "@/app/actions/categories";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { StructuredData } from "@/components/shared/structured-data";
import {
  categoryCollectionStructuredData,
  createPageMetadata,
} from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Categorias de Equipamentos",
  description:
    "Navegue pelos segmentos de produtos New Cycle e encontre equipamentos específicos para cada especialidade de reabilitação.",
  path: "/categorias",
  keywords: ["categorias de produtos", "segmentos new cycle", "fisioterapia"],
});

export default async function CategoriasPage() {
  const response = await listCategoriesAction({ orderByName: "asc" });

  const categories =
    response.success && response.data?.productCategories
      ? response.data.productCategories
      : [];
  const hasCategories = categories.length > 0;

  return (
    <div className="p-6">
      <Card
        title="Encontre produtos por seguimento"
        badge="Categorias"
        titleVariant="h1"
      >
        <Typography
          variant="p"
          className="mx-auto mt-4 max-w-2xl text-center text-white lg:!text-lg"
        >
          Explore os segmentos que organizam nosso catálogo e navegue pelos
          equipamentos pensados para cada necessidade clínica.
        </Typography>
      </Card>

      <section className="container-ryu flex flex-col gap-8 py-16 lg:py-32">
        <div aria-live="polite">
          {hasCategories ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categorias/${category.slug}`}
                  aria-label={`Ver produtos da categoria ${category.name}`}
                >
                  <div className="bg-background group rounded-lg border p-6 shadow-sm transition-all hover:scale-95">
                    <div className="mb-4 flex items-center justify-between">
                      <div className="text-primary flex size-10 items-center justify-center rounded-full bg-zinc-950">
                        <Boxes className="size-5 text-white" />
                      </div>
                      <ArrowUpRight className="size-5 opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>
                    <Typography variant="h3" className="text-lg lg:text-lg">
                      {category.name}
                    </Typography>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed bg-zinc-50 p-12 text-center">
              <Typography variant="h2" className="text-zinc-600">
                Nenhuma categoria encontrada
              </Typography>
              <Typography variant="p" className="text-zinc-500">
                Volte mais tarde ou entre em contato com nossa equipe para saber
                mais.
              </Typography>
            </div>
          )}
        </div>
      </section>
      <StructuredData data={categoryCollectionStructuredData(categories)} />
    </div>
  );
}
