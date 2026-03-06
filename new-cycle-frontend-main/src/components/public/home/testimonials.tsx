import { Card } from "@/components/ui/card";
import { SectionTitle } from "../section-title";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Separator } from "@/components/ui/separator";
import { CardDepoiment } from "../card-depoiment";
import { CompanyStats } from "../company-stats";
import { Typography } from "@/components/ui/typography";
import { listPartnerLogosAction } from "@/app/actions/partner-logos";
import type { PartnerLogo } from "@/types/partner-logo";
import Image from "next/image";
import Link from "next/link";
import { assets } from "@/lib/media/assets";

const yearsInMarket = new Date().getFullYear() - 2020;

const DEPOIMENTS_DATA = [
  {
    name: "Eugênia",
    business: "Mãe do Benício",
    videoUrl: assets.tetimonials.eugenia,
  },
  {
    name: "Alessandra",
    business: "Mãe do Caio",
    videoUrl: assets.tetimonials.alessandra,
  },
  {
    name: "Prof. Ricardo Santos",
    business: "Centro de Reabilitação Viver Bem",
    depoiment:
      "Trabalhamos com a New Cycle desde a inauguração do nosso centro. O portfólio diversificado permite que tenhamos tudo em um só fornecedor, o que facilita muito nossa gestão. Os equipamentos são certificados, seguros e atendem perfeitamente às necessidades dos nossos pacientes ortopédicos e geriátricos. Parceria de confiança!",
  },
  {
    name: "Dra. Juliana Ferreira",
    business: "Fisio & Saúde Reabilitação",
    depoiment:
      "Como proprietária de uma clínica pequena, precisava de equipamentos de qualidade sem comprometer meu investimento inicial. A New Cycle ofereceu condições excelentes de pagamento e me orientou na escolha ideal para o meu espaço. Hoje tenho uma clínica bem equipada e meus pacientes elogiam constantemente. Melhor decisão que tomei!",
  },
  {
    name: "Dr. Paulo Henrique Costa",
    business: "Hospital e Maternidade São Lucas",
    depoiment:
      "A New Cycle nos forneceu equipamentos para toda a ala de reabilitação pós-operatória. A qualidade dos produtos superou nossas expectativas. Equipamentos duráveis, modernos e que realmente fazem diferença no processo de recuperação dos pacientes. O suporte pós-venda é diferenciado - sempre que precisamos, somos atendidos rapidamente. Recomendo sem ressalvas!",
  },
];

async function getPartnerLogos(): Promise<PartnerLogo[]> {
  const response = await listPartnerLogosAction({
    orderByCreatedAt: "desc",
    take: 50,
    skip: 0,
  });

  if (!response.success || !response.data) {
    return [];
  }

  return response.data.partnerLogos;
}

export async function Testimonials() {
  const partnerLogos = await getPartnerLogos();
  const headingId = "testimonials-heading";

  return (
    <section id="depoimentos" aria-labelledby={headingId} className="p-6">
      <Card>
        <div className="container-ryu flex max-w-3xl flex-col items-start gap-24">
          <SectionTitle
            id={headingId}
            variant="dark"
            title="Quem Confia na New Cycle"
            badge="Muro do amor"
            description="De pequenas clínicas a hospitais de referência, nossos equipamentos fazem parte da evolução de milhares de pacientes todos os anos."
          />
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            ariaLabel="Carousel de depoimentos de clientes"
            className="mx-auto grid w-full items-center gap-4 md:grid-cols-[auto_1fr_auto]"
          >
            <CarouselPrevious className="hidden md:flex" />
            <CarouselContent>
              {DEPOIMENTS_DATA.map((depoiment) => {
                return (
                  <CarouselItem key={depoiment.business} className="relative">
                    <CardDepoiment
                      business={depoiment.business}
                      name={depoiment.name}
                      depoiment={depoiment.depoiment}
                      videoUrl={depoiment.videoUrl}
                    />
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            <div className="flex w-full items-center justify-end gap-2">
              <CarouselPrevious className="md:hidden" />
              <CarouselNext />
            </div>
          </Carousel>
          <div className="flex w-full flex-col gap-6 rounded-2xl border border-white p-8 text-white backdrop-blur-[2px]">
            <CompanyStats
              logoVariant="white"
              companyName="New Cycle Reabilitação"
              stats={{
                unitsSold: "+500",
                unitsSoldLabel: "Mais de 500 unidades vendidas",
                yearsInMarket: `${yearsInMarket}`,
                satisfaction: "98%",
              }}
            />
            <Separator />
            <CompanyStats
              logoVariant="grupo"
              companyName="Grupo Lion"
              stats={{
                unitsSold: "+10000",
                unitsSoldLabel: "Mais de 10000 unidades vendidas",
                yearsInMarket: "45",
                satisfaction: "98%",
              }}
            />
          </div>
          <div className="flex w-full flex-col items-start gap-4">
            <Typography
              variant="h3"
              className="text-center font-bold text-white [&]:text-lg"
            >
              Nossos Parceiros:
            </Typography>
            {partnerLogos.length > 0 ? (
              <Carousel
                autoscroll={{
                  speed: 0.5,
                  stopOnFocusIn: false,
                  stopOnInteraction: false,
                  stopOnMouseEnter: false,
                }}
                opts={{
                  align: "center",
                  loop: true,
                  dragFree: false,
                }}
                ariaLabel="Carousel de logos de parceiros"
                className="w-full rounded-2xl border border-white bg-white/5 p-4 backdrop-blur-[2px]"
                aria-hidden="true"
              >
                <CarouselContent>
                  {partnerLogos.map((logo) => (
                    <CarouselItem key={logo.id} className="basis-auto">
                      <Link
                        href={logo.link ?? ""}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-36 rounded-full bg-white px-4 select-none"
                      >
                        <Image
                          alt={logo.media.altText || logo.name}
                          src={logo.media.url}
                          width={logo.media.width || 200}
                          height={logo.media.height || 100}
                          loading="lazy"
                          quality={60}
                          sizes="(max-width: 768px) 40vw, 200px"
                          className="h-auto max-h-full w-auto max-w-full object-contain"
                        />
                      </Link>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            ) : (
              <div className="w-full rounded-2xl border border-white/40 bg-white/5 p-4 text-sm text-white backdrop-blur-[2px]">
                Em breve, mais logos de parceiros para exibir aqui.
              </div>
            )}
          </div>
        </div>
      </Card>
    </section>
  );
}
