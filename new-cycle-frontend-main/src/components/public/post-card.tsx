import { ImageOff } from "lucide-react";
import Image from "next/image";
import { Typography, type typographyVariants } from "../ui/typography";
import Link from "next/link";
import type { Post } from "@/types/post";
import { Badge } from "../ui/badge";
import { formatDate } from "@/lib/utils";
import type { VariantProps } from "class-variance-authority";

interface PostCardProps {
  post: Post;
  index?: number;
  titleHierarchy?: VariantProps<typeof typographyVariants>["variant"];
}

export function PostCard({
  post,
  index,
  titleHierarchy = "h3",
}: PostCardProps) {
  return (
    <article className="group relative flex h-full flex-col gap-6 rounded-2xl border border-zinc-200 bg-white p-6 transition-all duration-300 hover:scale-95 hover:will-change-transform">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl">
        {post.featuredImage ? (
          <Image
            src={post.featuredImage.url}
            alt={post.featuredImage.altText || post.title}
            fill
            title={post.featuredImage.title || undefined}
            priority={index === 0}
            loading={index === 0 ? "eager" : "lazy"}
            placeholder="empty"
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div
            className="flex size-full flex-col items-center justify-center gap-2 bg-zinc-100 text-zinc-400"
            aria-label="Sem imagem disponível"
          >
            <ImageOff className="size-12" aria-hidden="true" />
            <span className="text-sm">Sem imagem</span>
          </div>
        )}
      </div>
      <Badge>
        <time dateTime={post.publishedAt || undefined}>
          {formatDate(post.publishedAt)}
        </time>
      </Badge>
      <Typography variant={titleHierarchy} className="line-clamp-2 [&]:text-xl">
        <Link
          href={`/blog/${post.slug}`}
          className="before:absolute before:inset-0 before:z-10"
          aria-label={`Ler artigo: ${post.title}`}
        >
          {post.title}
        </Link>
      </Typography>
      <Typography variant="p" className="line-clamp-3 [&]:text-sm">
        {post.metaDescription || "..."}
      </Typography>
    </article>
  );
}
