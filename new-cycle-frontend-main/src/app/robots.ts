import type { MetadataRoute } from "next";
import { absoluteUrl, seoConfig } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/produtos",
          "/blog",
          "/categorias",
          "/empresa",
          "/fale-conosco",
        ],
        disallow: ["/admin", "/ryu", "/obrigado", "/api"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: seoConfig.siteUrl,
  };
}
