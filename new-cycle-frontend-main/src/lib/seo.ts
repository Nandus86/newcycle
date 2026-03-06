import type { Metadata } from "next";
import type { Product } from "@/types/product";
import type { Post } from "@/types/post";
import type { ProductCategory } from "@/types/category";
import { envClient } from "@/lib/env.client";
import { assets } from "@/lib/media/assets";
import { formatPhone } from "@/lib/utils";

const FALLBACK_SITE_URL = "https://www.newcyclereab.com.br";
const SITE_URL = envClient.NEXT_PUBLIC_SITE_URL ?? FALLBACK_SITE_URL;
const SITE_NAME = "New Cycle Reabilitação";
const SITE_DESCRIPTION =
  "Equipamentos profissionais de fisioterapia e reabilitação neurofuncional desenvolvidos pela New Cycle com suporte especializado, inovação e fabricação nacional.";
const CONTACT_EMAIL = "contato@newcyclereab.com.br";
const CONTACT_PHONE = envClient.NEXT_PUBLIC_WHATSAPP ?? "5517996815322";
const CONTACT_PHONE_DISPLAY = formatPhone(CONTACT_PHONE);
const CONTACT_PHONE_E164 = formatE164Phone(CONTACT_PHONE);

const ADDRESS = {
  streetAddress: "Estrada Vicinal Camilo Sato, KM 2.7",
  addressLocality: "Valentim Gentil",
  addressRegion: "SP",
  postalCode: "15523-899",
  addressCountry: "BR",
};

const DEFAULT_OG_IMAGE =
  "https://bucket-newcycle.nyc3.cdn.digitaloceanspaces.com/uploads/1758891234100-cff3543c-5fc8-480e-aedb-f87d3d418435-og-image.webp";

const SOCIAL_LINKS = [
  "https://www.facebook.com/newcyclereabilitacao",
  "https://www.instagram.com/newcyclereab/",
  "https://br.linkedin.com/company/new-cycle",
  `https://wa.me/${CONTACT_PHONE}`,
];

function formatE164Phone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `+55${digits.slice(1)}`;
  }
  if (digits.startsWith("55")) {
    return `+${digits}`;
  }
  return `+55${digits}`;
}

export const seoConfig = {
  siteUrl: SITE_URL,
  siteName: SITE_NAME,
  description: SITE_DESCRIPTION,
  contactEmail: CONTACT_EMAIL,
  contactPhone: CONTACT_PHONE_DISPLAY,
  contactPhoneE164: CONTACT_PHONE_E164,
  address: ADDRESS,
};

export function absoluteUrl(path = "/"): string {
  if (!path.startsWith("/")) {
    return path;
  }
  return new URL(path, SITE_URL).toString();
}

export const defaultSocialImage = DEFAULT_OG_IMAGE;

interface CreatePageMetadataOptions {
  title: string;
  description?: string;
  path?: string;
  image?: string | string[];
  type?: "website" | "article";
  publishedTime?: string | null;
  modifiedTime?: string | null;
  noindex?: boolean;
  keywords?: string[];
  alternates?: Metadata["alternates"];
}

export function createPageMetadata({
  title,
  description = SITE_DESCRIPTION,
  path = "/",
  image,
  type = "website",
  publishedTime,
  modifiedTime,
  noindex,
  keywords,
  alternates,
}: CreatePageMetadataOptions): Metadata {
  const canonical = absoluteUrl(path);
  const baseImages = Array.isArray(image) ? image : [image ?? DEFAULT_OG_IMAGE];

  const robots = noindex
    ? {
        index: false,
        follow: false,
      }
    : {
        index: true,
        follow: true,
      };

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical,
      ...alternates,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      type,
      images: baseImages.map((url) => ({
        url,
        alt: title,
      })),
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: baseImages[0],
    },
    robots,
  };
}

export function plainText(value?: string | null): string {
  if (!value) return "";
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function organizationStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: assets.logos.colored,
    sameAs: SOCIAL_LINKS,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: CONTACT_PHONE_E164,
        contactType: "customer support",
        areaServed: "BR",
        availableLanguage: ["Portuguese"],
      },
    ],
  };
}

export function localBusinessStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalBusiness",
    name: SITE_NAME,
    image: assets.logos.white,
    url: SITE_URL,
    telephone: CONTACT_PHONE_E164,
    email: CONTACT_EMAIL,
    address: {
      "@type": "PostalAddress",
      ...ADDRESS,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "18:00",
      },
    ],
  };
}

export function webSiteStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/produtos?busca={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function productStructuredData(product: Product) {
  const description =
    product.metaDescription ||
    plainText(product.shortDescription) ||
    plainText(product.description);

  const image = product.featuredImage?.url
    ? product.featuredImage.url
    : assets.logos.colored;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.metaTitle || product.name,
    description,
    sku: product.id,
    url: absoluteUrl(`/produtos/${product.slug}`),
    image,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
      logo: assets.logos.colored,
    },
    category: product.category?.name,
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/produtos/${product.slug}`),
      priceCurrency: "BRL",
      price: "0",
      availability: "https://schema.org/InStock",
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
      },
    },
  };
}

export function productCollectionStructuredData(items: Product[], url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Catálogo de equipamentos de reabilitação",
    description:
      "Lista completa de produtos New Cycle para fisioterapia, reabilitação neurológica e pediatria.",
    url,
    hasPart: items.slice(0, 12).map((product) => ({
      "@type": "Product",
      name: product.name,
      url: absoluteUrl(`/produtos/${product.slug}`),
    })),
  };
}

export function categoryCollectionStructuredData(
  categories: ProductCategory[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Categorias de produtos New Cycle",
    description:
      "Segmentação de equipamentos por especialidade clínica e tipo de tratamento.",
    url: absoluteUrl("/categorias"),
    hasPart: categories.map((category, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: category.name,
      url: absoluteUrl(`/categorias/${category.slug}`),
    })),
  };
}

export function blogPostingStructuredData(post: Post) {
  const published =
    post.publishedAt ?? post.createdAt ?? new Date().toISOString();
  const updated = post.updatedAt ?? published;
  const image = post.featuredImage?.url ?? assets.logos.colored;
  const text =
    post.metaDescription ?? plainText(post.content).slice(0, 220) ?? "";
  const description = text.length > 220 ? `${text.slice(0, 217)}...` : text;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.metaTitle || post.title,
    description,
    image,
    url: absoluteUrl(`/blog/${post.slug}`),
    datePublished: new Date(published).toISOString(),
    dateModified: new Date(updated).toISOString(),
    author: {
      "@type": "Organization",
      name: SITE_NAME,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: assets.logos.colored,
      },
    },
  };
}

export function blogCollectionStructuredData(posts: Post[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Blog New Cycle",
    description:
      "Artigos sobre fisioterapia, reabilitação, neurofuncionalidade e inovações clínicas.",
    url: absoluteUrl("/blog"),
    blogPost: posts.slice(0, 10).map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: absoluteUrl(`/blog/${post.slug}`),
      datePublished: post.publishedAt
        ? new Date(post.publishedAt).toISOString()
        : undefined,
    })),
  };
}

export function contactPageStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Fale com a New Cycle",
    description:
      "Canal direto para falar com especialistas de fisioterapia e solicitar cotações.",
    url: absoluteUrl("/fale-conosco"),
    potentialAction: {
      "@type": "CommunicateAction",
      target: `mailto:${CONTACT_EMAIL}`,
    },
  };
}

export function companyStoryStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "Nossa História",
    description:
      "Conheça a trajetória do Grupo Lion e a criação da New Cycle, referência em equipamentos para reabilitação.",
    url: absoluteUrl("/empresa"),
  };
}
