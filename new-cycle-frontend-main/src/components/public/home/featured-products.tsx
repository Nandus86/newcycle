import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselDots,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import { listProductsAction } from "@/app/actions/products";
import { ButtonAddToCart } from "../../ui/button-add-to-cart";
import { SectionTitle } from "../section-title";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { Typography } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export async function FeaturedProducts() {
  const response = await listProductsAction({
    status: "PUBLISHED",
    isFeatured: true,
    take: 10,
  });

  const products = response.success ? response.data?.products || [] : [];

  if (products.length === 0) {
    return null;
  }

  return (
    <section
      id="produtos-em-destaque"
      aria-labelledby="featured-products-heading"
      className="container-ryu flex flex-col gap-12 px-6 py-16 md:gap-24 lg:py-32"
    >
      <SectionTitle
        id="featured-products-heading"
        title="Produtos em Destaque"
        badge="Destaques"
        description="Desenvolvidos para cuidar de quem mais precisa: crianças e pacientes em reabilitação neurológica"
      />
      <Carousel
        autoplay
        opts={{
          align: "start",
          loop: true,
        }}
        aria-label="Produtos em destaque"
      >
        <CarouselContent>
          {products.map((product, index) => (
            <CarouselItem key={product.id} className="h-full">
              <div className="group relative flex flex-col items-center gap-4 md:flex-row md:gap-10">
                <div className="flex items-center justify-center rounded-2xl border border-zinc-300 bg-zinc-100 md:size-[400px]">
                  {product.featuredImage ? (
                    <Image
                      src={product.featuredImage.url}
                      alt={product.featuredImage.altText || product.name}
                      width={product.featuredImage.width || 600}
                      height={product.featuredImage.height || 600}
                      title={product.featuredImage.title || undefined}
                      priority={index === 0}
                      placeholder="empty"
                      quality={65}
                      loading={index === 0 ? "eager" : "lazy"}
                      sizes="(max-width: 768px) 85vw, 360px"
                      className="object-contain"
                    />
                  ) : (
                    <div
                      className="flex size-full flex-col items-center justify-center gap-2 text-zinc-400"
                      aria-label="Sem imagem disponível"
                    >
                      <ImageOff className="size-12" aria-hidden="true" />
                      <span className="text-sm">Sem imagem</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-6 md:gap-12">
                  <div className="flex flex-col gap-4 md:gap-6">
                    <Typography variant="h3">
                      <Link
                        href={`/produtos/${product.slug}`}
                        className="before:absolute before:inset-0 before:z-0"
                      >
                        {product.name}
                      </Link>
                    </Typography>
                    <Typography
                      variant="p"
                      className="line-clamp-2 p-0 md:line-clamp-3"
                    >
                      {product.shortDescription}
                    </Typography>
                  </div>
                  <div className="relative z-10 flex flex-wrap gap-4">
                    <ButtonAddToCart product={product} />
                    <Button
                      variant="outline"
                      asChild
                      className="hidden md:flex"
                    >
                      <Link href={`/produtos/${product.slug}`}>
                        Ver Produto
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="mt-4 flex items-center justify-end gap-4 md:justify-between">
          <CarouselDots className="hidden md:flex" />
          <div className="flex gap-2">
            <CarouselPrevious />
            <CarouselNext />
          </div>
        </div>
      </Carousel>
    </section>
  );
}
