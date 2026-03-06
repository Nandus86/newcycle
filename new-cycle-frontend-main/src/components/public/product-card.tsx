import type { Product } from "@/types/product";
import { ImageOff } from "lucide-react";
import Image from "next/image";
import { Typography, type typographyVariants } from "../ui/typography";
import Link from "next/link";
import { ButtonAddToCart } from "../ui/button-add-to-cart";
import type { VariantProps } from "class-variance-authority";

interface ProductCardProps {
  product: Product;
  index?: number;
  titleHierarchy?: VariantProps<typeof typographyVariants>["variant"];
}

export function ProductCard({
  product,
  index,
  titleHierarchy = "h3",
}: ProductCardProps) {
  return (
    <article className="group relative flex h-full flex-col gap-4 rounded-2xl border border-zinc-300 bg-zinc-100 p-6 transition-all duration-300 hover:scale-95 hover:will-change-transform">
      <Typography
        variant={titleHierarchy}
        className="line-clamp-2 h-11 [&]:text-base"
      >
        <Link
          href={`/produtos/${product.slug}`}
          className="before:absolute before:inset-0 before:z-10"
          aria-label={`Ver detalhes do produto: ${product.name}`}
        >
          {product.name}
        </Link>
      </Typography>
      <div className="relative my-auto aspect-square w-full overflow-hidden rounded-2xl">
        {product.featuredImage ? (
          <Image
            src={product.featuredImage.url}
            alt={product.featuredImage.altText || product.name}
            fill
            title={product.featuredImage.title || undefined}
            priority={index === 0}
            loading={index === 0 ? "eager" : "lazy"}
            placeholder="empty"
            sizes="(max-width: 768px) 270px, 350px"
            quality={65}
            className="object-contain"
          />
        ) : (
          <div
            className="flex size-full flex-col items-center justify-center gap-2 bg-white text-zinc-600"
            aria-label="Sem imagem disponível"
          >
            <ImageOff className="size-12" aria-hidden="true" />
            <span className="text-sm">Sem imagem</span>
          </div>
        )}
      </div>
      <ButtonAddToCart product={product} className="relative z-20 w-full" />
    </article>
  );
}
