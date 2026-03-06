import Link from "next/link";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Separator } from "../ui/separator";
import { Typography } from "../ui/typography";
import Image from "next/image";
import { assets } from "@/lib/media/assets";
import { Logo } from "../ui/logo";
import { SocialIcons } from "../ui/social-icons";
import { ActiveLink } from "../ui/active-link";
import { listCategoriesAction } from "@/app/actions/categories";
import { menuItems } from "@/lib/menus";
import { envClient } from "@/lib/env.client";

export async function Footer() {
  let categories: { slug: string; name: string }[] = [];

  try {
    const response = await listCategoriesAction({ orderByName: "asc" });

    categories =
      response.success && response.data?.productCategories
        ? response.data.productCategories
        : [];
  } catch (error) {
    console.error("Erro ao carregar categorias para o rodapé", error);
  }

  return (
    <footer className="px-6 pb-6">
      <Card variant="dark">
        <div className="container-ryu flex flex-col gap-4">
          <Badge>Junte-se a inovação</Badge>
          <Typography variant="h2" className="text-white">
            Dê o Primeiro Passo com a Gente
          </Typography>
          <div className="mt-2 flex flex-wrap gap-6 lg:mt-6">
            <Button variant="secondary" asChild className="w-full sm:w-auto">
              <Link href="/produtos">Fazer uma cotação</Link>
            </Button>
            <Button
              className="w-full border-white text-white hover:text-black sm:w-auto"
              variant="ghost"
              asChild
            >
              <Link href="/fale-conosco">Falar com um atendente</Link>
            </Button>
          </div>
          <Separator className="my-6 bg-zinc-50/20" />
          <div className="flex flex-col gap-12 text-white lg:flex-row">
            <div className="flex flex-1 flex-col gap-4">
              <div className="flex flex-col gap-3">
                <Logo variant="white" />
                <address className="mt-2 not-italic">
                  <Typography variant="h3" className="[&]:text-base">
                    Entre em contato:
                  </Typography>
                  <ul className="list-disc [&>li]:ml-4">
                    <li className="break-all">
                      <Typography variant="span">
                        <Link
                          target="_blank"
                          rel="noopener noreferrer"
                          href={`https://wa.me/${envClient.NEXT_PUBLIC_WHATSAPP}?text=%22Oi,%20tudo%20bem?%20Vim%20pelo%20site%20da%20New%20Cycle.%20Preciso%20de%20ajuda,%20consegue%20me%20ajudar?%22`}
                          aria-label="Falar conosco via WhatsApp: (17) 99681-5322"
                        >
                          (17) 99681-5322
                        </Link>
                      </Typography>
                    </li>
                    <li>
                      <Typography variant="span">
                        <Link
                          href="mailto:contato@newcyclereab.com.br"
                          aria-label="Enviar email para contato@newcyclereab.com.br"
                        >
                          contato@newcyclereab.com.br
                        </Link>
                      </Typography>
                    </li>
                    <li>
                      <Typography variant="span">
                        Fazenda Marinheiro de Cima - Estr. Vicinal Camilo Sato,
                        KM 2.7, Valentim Gentil - SP, 15523-899
                      </Typography>
                    </li>
                  </ul>
                </address>
              </div>
              <SocialIcons variant="icon" color="white" />
            </div>
            {menuItems && menuItems.length > 0 && (
              <div className="flex shrink-0 flex-col gap-4 md:w-36">
                <Typography variant="h3" className="[&]:text-base">
                  Links Úteis
                </Typography>
                <nav aria-label="Links úteis">
                  <ul className="flex flex-col gap-1">
                    {menuItems.map((item) => {
                      return (
                        <li key={item.href}>
                          <ActiveLink
                            variant="simple"
                            activeStyle="underline"
                            href={item.href}
                          >
                            {item.label}
                          </ActiveLink>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            )}
            {categories.length > 0 && (
              <div className="flex shrink-0 flex-col gap-4">
                <Typography variant="h3" className="[&]:text-base">
                  Categorias
                </Typography>
                <nav aria-label="Categorias de produtos">
                  <ul className="flex flex-col gap-1">
                    {categories.map((categorie) => {
                      return (
                        <li key={categorie.slug}>
                          <ActiveLink
                            variant="simple"
                            activeStyle="underline"
                            href={`/categorias/${categorie.slug}`}
                          >
                            {categorie.name}
                          </ActiveLink>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            )}
            <div className="flex shrink-0 flex-col gap-4">
              <Typography variant="h3" className="[&]:text-base">
                Políticas
              </Typography>
              <nav aria-label="Políticas e termos">
                <ul className="flex flex-col gap-1">
                  <li>
                    <ActiveLink
                      variant="simple"
                      activeStyle="underline"
                      href="/politicas-de-privacidade"
                    >
                      Políticas de Privacidade
                    </ActiveLink>
                  </li>
                  <li>
                    <ActiveLink
                      variant="simple"
                      activeStyle="underline"
                      href="/termos-de-uso"
                    >
                      Termos de Uso
                    </ActiveLink>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
          <div className="flex flex-col">
            <Image
              src={assets.geral.footerDivider}
              width={1100}
              height={210}
              alt="Divider New Cycle"
              aria-hidden="true"
              loading="lazy"
              className="my-6 w-full"
            />
            <Typography variant="span" className="text-zinc-200">
              New Cycle Reabilitação | © 2025 – Todos os direitos reservados.
              CNPJ: 36.654.007 / 0001-74
            </Typography>
          </div>
        </div>
      </Card>
    </footer>
  );
}
