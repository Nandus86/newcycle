import { Hero } from "@/components/public/home/hero";
import { FeaturedProducts } from "@/components/public/home/featured-products";
import { RehabilitationCenter } from "@/components/public/home/rehabilitation-center";
import { Why } from "@/components/public/home/why";
import { Testimonials } from "@/components/public/home/testimonials";
import { GalleryShowcase } from "@/components/public/home/gallery";
import { Partner } from "@/components/public/home/partner";
import { NewsBlog } from "@/components/public/home/news-blog";
import { StructuredData } from "@/components/shared/structured-data";
import { createPageMetadata, localBusinessStructuredData } from "@/lib/seo";

export const revalidate = 86400; // 24h

export const metadata = createPageMetadata({
  title: "Equipamentos de Reabilitação e Fisioterapia",
  description:
    "A New Cycle desenvolve equipamentos inteligentes para fisioterapia e reabilitação neurológica com fabricação nacional.",
  path: "/",
  keywords: [
    "equipamentos de reabilitação",
    "fisioterapia tecnológica",
    "new cycle reabilitação",
    "reabilitação neurológica pediátrica",
  ],
});

export default async function Home() {
  return (
    <>
      <Hero />
      <FeaturedProducts />
      <RehabilitationCenter />
      <Why />
      <Testimonials />
      <Partner />
      <GalleryShowcase />
      <NewsBlog />
      <StructuredData data={localBusinessStructuredData()} />
    </>
  );
}
