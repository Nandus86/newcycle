import Image from "next/image";
import Link from "next/link";

import { listGalleryItemsAction } from "@/app/actions/gallery";
import { Card } from "@/components/ui/card";
import { SectionTitle } from "../section-title";
import { ImageZoom } from "@/components/ui/image-zoom";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import type { GalleryItem } from "@/types/gallery";

async function getGalleryItems(): Promise<GalleryItem[]> {
  const response = await listGalleryItemsAction({
    orderByCreatedAt: "desc",
    take: 15,
    skip: 0,
  });

  if (!response.success || !response.data) {
    return [];
  }

  return response.data.galleryItems;
}

export async function GalleryShowcase() {
  const galleryItems = await getGalleryItems();
  const headingId = "gallery-heading";

  return (
    <section
      id="galeria"
      aria-labelledby={headingId}
      className="px-6 py-16 lg:py-28"
    >
      <Card className="overflow-hidden border-none">
        <div className="container-ryu relative flex flex-col gap-10 lg:gap-14">
          <SectionTitle
            id={headingId}
            variant="dark"
            orientation="left"
            badge="Galeria"
            title="Espaços, equipes e pacientes em movimento"
            description="Uma seleção das cenas reais onde a New Cycle está presente. Inspire-se, compartilhe com o time e imagine o próximo passo da sua estrutura."
          />

          <div className="w-full rounded-2xl border border-white bg-white/10 p-6 backdrop-blur-[2px]">
            {galleryItems.length > 0 ? (
              <Carousel
                autoscroll={{
                  speed: 1.2,
                  stopOnInteraction: false,
                  stopOnMouseEnter: false,
                  stopOnFocusIn: false,
                }}
                opts={{
                  align: "start",
                  loop: true,
                  dragFree: true,
                }}
                ariaLabel="Carrossel de imagens da galeria"
                className="w-full"
              >
                <CarouselContent className="mt-6">
                  {galleryItems.map((item) => {
                    const figure = (
                      <div className="group relative h-full">
                        <div className="relative aspect-square w-full">
                          <ImageZoom
                            zoomMargin={32}
                            className="block h-full w-full"
                          >
                            <Image
                              src={item.media.url}
                              alt={item.media.altText || item.name}
                              fill
                              sizes="(max-width: 768px) 90vw, (max-width: 1024px) 45vw, 420px"
                              className="object-contain transition duration-500 group-hover:scale-[1.03]"
                              loading="lazy"
                              quality={85}
                              priority={false}
                            />
                          </ImageZoom>
                        </div>
                        {item.link ? (
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/50 opacity-0 transition duration-300 group-hover:opacity-100" />
                        ) : null}
                      </div>
                    );

                    return (
                      <CarouselItem
                        key={item.id}
                        className="basis-full sm:basis-1/2 lg:basis-1/3"
                      >
                        {item.link ? (
                          <Link
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block h-full focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-slate-950 focus:outline-none"
                          >
                            {figure}
                          </Link>
                        ) : (
                          figure
                        )}
                      </CarouselItem>
                    );
                  })}
                </CarouselContent>
              </Carousel>
            ) : (
              <div className="rounded-2xl border border-white/15 bg-white/5 p-6 text-sm text-white backdrop-blur-[2px]">
                Estamos preparando novas imagens para esta galeria. Cadastre-as
                na área administrativa para vê-las aqui.
              </div>
            )}
          </div>
        </div>
      </Card>
    </section>
  );
}
