import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Typography } from "@/components/ui/typography";
import { VideoPlayer } from "@/components/shared/video-player";
import { listBannersAction } from "@/app/actions/banners";
import type { Banner } from "@/types/banner";
import Image from "next/image";
import Link from "next/link";

export async function Hero() {
  const response = await listBannersAction({
    orderByCreatedAt: "desc",
  });

  const banners: Banner[] = response.success
    ? response.data?.banners || []
    : [];

  const headingId = "hero-heading";

  return (
    <section id="hero" className="p-6" aria-labelledby={headingId}>
      <Card>
        <div className="container-ryu flex flex-col items-start gap-12 pt-10 lg:pt-16">
          <div className="flex flex-col gap-2">
            <Typography
              variant="h1"
              className="text-white capitalize"
              id={headingId}
            >
              Transformando movimento em esperança
            </Typography>
            <Typography variant="p" className="mt-4 text-white lg:text-xl">
              Equipamentos de fisioterapia de ponta, especialmente para
              pediatria e reabilitação neurológica, que devolvem sorrisos e
              autonomia em cada passo.
            </Typography>
          </div>
          <Button asChild variant="secondary">
            <Link href="/produtos">Fazer cotação agora</Link>
          </Button>

          {/* Render carousel only if banners exist */}
          {banners.length > 0 && (
            <Carousel
              // autoplay
              opts={{
                align: "start",
                loop: true,
              }}
              className="mx-auto w-full"
            >
              <CarouselContent>
                {banners.map((banner, index) => (
                  <CarouselItem key={banner.id} className="basis-full">
                    {banner.media.type === "VIDEO" ? (
                      <VideoPlayer
                        className="rounded-xl border-2 border-white bg-sky-950"
                        src={banner.media.url}
                        autoplay
                      />
                    ) : banner.media.type === "IMAGE" ? (
                      banner.link ? (
                        <a
                          href={banner.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block h-full w-full"
                        >
                          <Image
                            src={banner.media.url}
                            alt={banner.media.altText || "Banner"}
                            width={banner.media.width || 1920}
                            height={banner.media.height || 1080}
                            priority={index === 0}
                            quality={70}
                            sizes="(max-width: 1024px) 100vw, 960px"
                            className="h-full w-full rounded-xl border-2 border-white bg-sky-950 object-contain"
                          />
                        </a>
                      ) : (
                        <Image
                          src={banner.media.url}
                          alt={banner.media.altText || "Banner"}
                          width={banner.media.width || 1920}
                          height={banner.media.height || 1080}
                          priority={index === 0}
                          quality={70}
                          sizes="(max-width: 1024px) 100vw, 960px"
                          className="h-full w-full rounded-xl border-2 border-white bg-sky-950 object-contain"
                        />
                      )
                    ) : null}
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="mt-4 flex items-center justify-end gap-4 md:justify-between">
                <CarouselDots theme="dark" className="hidden md:flex" />
                <div className="flex gap-2">
                  <CarouselPrevious />
                  <CarouselNext />
                </div>
              </div>
            </Carousel>
          )}
        </div>
      </Card>
    </section>
  );
}
