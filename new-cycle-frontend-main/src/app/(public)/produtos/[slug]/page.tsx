import { cache } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import {
  getProductBySlugAction,
  listComplementaryProductsAction,
} from "@/app/actions/products";
import { ProductsSlider } from "@/components/public/products-slider";
import { SectionTitle } from "@/components/public/section-title";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { listSpecificationsAction } from "@/app/actions/specifications";
import { VideoPlayer } from "@/components/shared/video-player";
import { Typography } from "@/components/ui/typography";
import { BadgeCheck, CreditCard, ImageOff, Truck } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselThumbs,
  CarouselThumb,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import { ButtonAddToCart } from "@/components/ui/button-add-to-cart";
import { ImageZoom } from "@/components/ui/image-zoom";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { StructuredData } from "@/components/shared/structured-data";
import {
  createPageMetadata,
  plainText,
  productStructuredData,
} from "@/lib/seo";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = "force-static";
export const revalidate = 3600;
const getProduct = cache(async (slug: string) => {
  const productResponse = await getProductBySlugAction({
    slug,
  });

  if (!productResponse.success || !productResponse.data) {
    return null;
  }

  return productResponse.data;
});

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return createPageMetadata({
      title: "Produto não Encontrado",
      description: "O equipamento solicitado não foi localizado.",
      path: `/produtos/${slug}`,
      noindex: true,
    });
  }

  const title = product.metaTitle || `${product.name}`;
  const description =
    product.metaDescription ||
    plainText(product.shortDescription) ||
    plainText(product.description);

  const image = product.featuredImage?.url;

  return createPageMetadata({
    title,
    description,
    path: `/produtos/${product.slug}`,
    image,
    keywords: [
      product.name,
      "equipamento de reabilitação",
      product.category?.name || "",
    ].filter(Boolean),
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await getProduct(slug);

  if (!product) {
    return notFound();
  }

  const [complementaryResponse, specificationsResponse] = await Promise.all([
    listComplementaryProductsAction({
      productId: product.id,
      status: "PUBLISHED",
      take: 6,
    }),
    listSpecificationsAction({
      productId: product.id,
      orderByOrder: "asc",
      take: 100,
    }),
  ]);

  const complementaryProducts = complementaryResponse.success
    ? complementaryResponse.data?.products || []
    : [];

  const specifications = specificationsResponse.success
    ? [...(specificationsResponse.data?.productSpecifications || [])].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0),
      )
    : [];

  const galleryImages =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : product.featuredImage
        ? [product.featuredImage]
        : [];

  const hasGalleryImages = galleryImages.length > 0;
  const carouselAriaLabel = `Galeria de imagens do produto ${product.name}`;
  const shortDescriptionHeadingId = "product-short-description";
  const productTitleId = "product-title";
  const sanitizedShortDescription = sanitizeHtml(product.shortDescription);
  const sanitizedDescription = sanitizeHtml(product.description);

  return (
    <>
      <article aria-labelledby={productTitleId}>
        {/* Hero Section */}
        <div className="p-6">
          <Card
            title={product.name}
            badge="Produto"
            titleVariant="h1"
            titleId={productTitleId}
          />
        </div>

        <section className="container-ryu flex max-w-7xl flex-col items-center gap-12 px-6 py-16 md:flex-row lg:gap-16 lg:py-32">
          <div className="w-full">
            {hasGalleryImages ? (
              <Carousel
                opts={{
                  align: "start",
                  loop: galleryImages.length > 1,
                }}
                ariaLabel={carouselAriaLabel}
              >
                <div className="flex items-center gap-4">
                  <CarouselPrevious className="shrink-0" />
                  <div className="flex-1">
                    <CarouselContent>
                      {galleryImages.map((media, index) => (
                        <CarouselItem
                          key={media.id ?? index}
                          className="basis-full"
                          aria-label={`Imagem ${index + 1} de ${galleryImages.length} do produto ${product.name}`}
                        >
                          <div
                            className="relative aspect-square overflow-hidden rounded-2xl border border-zinc-300 bg-zinc-100"
                            role="img"
                            aria-label={
                              media.altText ||
                              `Visual do produto ${product.name}`
                            }
                          >
                            <ImageZoom>
                              <Image
                                src={media.url}
                                alt={media.altText || product.name}
                                fill
                                sizes="(max-width: 1024px) 100vw, 1200px"
                                className="object-cover"
                                loading={index === 0 ? "eager" : "lazy"}
                                priority={index === 0}
                              />
                            </ImageZoom>
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                  </div>
                  <CarouselNext className="shrink-0" />
                </div>
                <CarouselThumbs className="mt-4 justify-center" size="sm">
                  {galleryImages.map((media, index) => (
                    <CarouselThumb
                      key={media.id ?? `thumb-${index}`}
                      aria-label={`Visualizar imagem ${index + 1}`}
                      className="cursor-pointer"
                    >
                      <div className="relative h-full w-full overflow-hidden rounded-lg border border-zinc-300 bg-zinc-100">
                        <Image
                          src={media.url}
                          alt={media.altText || product.name}
                          fill
                          sizes="(max-width: 768px) 20vw, 96px"
                          quality={60}
                          loading="lazy"
                          className="object-cover"
                        />
                      </div>
                    </CarouselThumb>
                  ))}
                </CarouselThumbs>
              </Carousel>
            ) : (
              <div
                className="flex aspect-square w-full flex-col items-center justify-center gap-6 rounded-3xl border border-zinc-200 bg-zinc-50 p-6 text-center text-zinc-400"
                role="img"
                aria-label="Produto sem imagens disponíveis"
              >
                <ImageOff className="size-24" />
                Imagem não disponível
              </div>
            )}
          </div>
          <div className="flex w-full flex-col gap-12">
            <section
              aria-labelledby={shortDescriptionHeadingId}
              className="space-y-4"
            >
              <h2 id={shortDescriptionHeadingId} className="sr-only">
                Descrição curta do produto
              </h2>
              <div
                className="prose-content"
                dangerouslySetInnerHTML={{ __html: sanitizedShortDescription }}
                role="region"
                aria-live="polite"
              />
            </section>
            <ButtonAddToCart
              product={product}
              className="relative z-20 w-full"
            />

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center rounded-xl bg-sky-50 p-3 shadow-inner shadow-sky-600/30">
                  <BadgeCheck className="size-5" aria-hidden="true" />
                </div>
                <Typography variant="span">Qualidade garantida</Typography>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center rounded-xl bg-sky-50 p-3 shadow-inner shadow-sky-600/30">
                  <CreditCard className="size-5" aria-hidden="true" />
                </div>
                <Typography variant="span">Parcelamento facilitado</Typography>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center rounded-xl bg-sky-50 p-3 shadow-inner shadow-sky-600/30">
                  <Truck className="size-5" aria-hidden="true" />
                </div>
                <Typography variant="span">Frete expresso</Typography>
              </div>
            </div>
          </div>
        </section>

        {product.video && (
          <section className="container-ryu flex flex-col gap-12 px-6 py-16 md:gap-24 lg:py-32">
            <VideoPlayer
              autoplay
              className="rounded-xl bg-sky-950"
              src={product.video.url}
            />
          </section>
        )}

        <section className="container-ryu flex flex-col gap-12 px-6 py-16 md:gap-24 lg:py-32">
          <SectionTitle
            title="Descubra o Que Torna Esse Produto Especial"
            badge="Descrição"
          />
          <div
            className="prose-content"
            dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
            role="region"
            aria-label="Descrição longa do produto"
          />
        </section>

        {specifications && (
          <section className="container-ryu flex flex-col gap-12 px-6 py-16 md:gap-24 lg:py-32">
            <SectionTitle
              title="Detalhes que Fazem a Diferença"
              badge="Especificações"
              description="Tudo o que você precisa saber sobre dimensões, materiais e funcionalidades para tomar a melhor decisão."
              orientation="left"
            />
            <Table className="table-fixed border-separate border-spacing-x-1.5">
              <TableBody className="text-base">
                {specifications.map((specification) => (
                  <TableRow key={specification.id} className="even:bg-zinc-100">
                    <TableCell className="rounded-l-xl">
                      <Typography
                        className="font-bold whitespace-break-spaces"
                        variant="span"
                        font="raleway"
                      >
                        {specification.key}
                      </Typography>
                    </TableCell>
                    <TableCell className="rounded-r-xl">
                      <Typography
                        className="whitespace-break-spaces"
                        variant="span"
                      >
                        {specification.value}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        )}
      </article>

      {complementaryProducts.length > 0 && (
        <section className="container-ryu flex flex-col gap-12 px-6 py-16 md:gap-24 lg:py-32">
          <SectionTitle
            title="Produtos Complementares"
            badge="Recomendados"
            description="Explore outras opções que atendem às mesmas necessidades de reabilitação com excelência."
          />
          <ProductsSlider products={complementaryProducts} />
        </section>
      )}
      <StructuredData data={productStructuredData(product)} />
    </>
  );
}
