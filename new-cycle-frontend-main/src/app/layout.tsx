import React from "react";
import type { Metadata } from "next";
import "../styles/globals.css";
import { montserrat, raleway } from "@/lib/fonts";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/contexts/cart-context";
import {
  defaultSocialImage,
  organizationStructuredData,
  seoConfig,
  webSiteStructuredData,
} from "@/lib/seo";
import { StructuredData } from "@/components/shared/structured-data";

export const metadata: Metadata = {
  metadataBase: new URL(seoConfig.siteUrl),
  title: {
    default: `${seoConfig.siteName} | Tecnologia em Reabilitação`,
    template: `%s | ${seoConfig.siteName}`,
  },
  description: seoConfig.description,
  keywords: [
    "equipamentos de reabilitação",
    "fisioterapia",
    "New Cycle",
    "reabilitação neurológica",
    "reabilitação pediátrica",
    "equipamentos hospitalares",
  ],
  applicationName: seoConfig.siteName,
  category: "healthcare",
  authors: [{ name: seoConfig.siteName, url: seoConfig.siteUrl }],
  creator: seoConfig.siteName,
  publisher: "Grupo Lion",
  alternates: {
    canonical: seoConfig.siteUrl,
  },
  openGraph: {
    type: "website",
    siteName: seoConfig.siteName,
    title: seoConfig.siteName,
    description: seoConfig.description,
    locale: "pt_BR",
    url: seoConfig.siteUrl,
    images: [
      {
        url: defaultSocialImage,
        width: 1200,
        height: 630,
        alt: seoConfig.siteName,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: seoConfig.siteName,
    description: seoConfig.description,
    images: [defaultSocialImage],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-br"
      className={`${montserrat.className} ${montserrat.variable} ${raleway.variable} h-full`}
    >
      <body className="antialiased">
        <CartProvider>
          {children}
          <Toaster position="bottom-left" closeButton />
        </CartProvider>
        <StructuredData
          data={[organizationStructuredData(), webSiteStructuredData()]}
        />
      </body>
    </html>
  );
}
