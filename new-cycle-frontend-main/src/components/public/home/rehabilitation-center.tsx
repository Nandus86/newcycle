import { listProductsAction } from "@/app/actions/products";
import { SectionTitle } from "../section-title";
import { ProductsSlider } from "../products-slider";

export async function RehabilitationCenter() {
  const response = await listProductsAction({
    status: "PUBLISHED",
    isFeatured: false,
    take: 6,
  });

  const products = response.success ? response.data?.products || [] : [];

  if (products.length === 0) {
    return null;
  }

  return (
    <section
      id="centro-de-reabilitacao"
      aria-labelledby="centro-de-reabilitacao-heading"
      className="container-ryu flex flex-col gap-12 px-6 py-16 md:gap-24 lg:py-32"
    >
      <SectionTitle
        id="centro-de-reabilitacao-heading"
        title="Ideal Para o seu Centro de Reabilitação"
        badge="Especialidade"
        description="A escolha certa para quem busca acelerar resultados clínicos com segurança, qualidade e apoio técnico completo."
      />
      <ProductsSlider products={products} />
    </section>
  );
}
