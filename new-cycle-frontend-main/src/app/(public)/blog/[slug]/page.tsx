import { cache } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getPostBySlugAction } from "@/app/actions/posts";
import { Typography } from "@/components/ui/typography";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { NewsBlog } from "@/components/public/home/news-blog";
import { formatDate } from "@/lib/utils";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { StructuredData } from "@/components/shared/structured-data";
import {
  blogPostingStructuredData,
  createPageMetadata,
  plainText,
} from "@/lib/seo";

interface PostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = "force-static";
export const revalidate = 3600;
const getPost = cache(async (slug: string) => {
  const postResponse = await getPostBySlugAction({
    slug,
  });

  if (!postResponse.success || !postResponse.data) {
    return null;
  }

  return postResponse.data;
});

export async function generateMetadata({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return createPageMetadata({
      title: "Artigo não encontrado",
      description: "Este conteúdo não está disponível.",
      path: `/blog/${slug}`,
      noindex: true,
    });
  }

  const title = post.metaTitle || `${post.title} | Blog New Cycle`;
  const description = post.metaDescription || plainText(post.content);

  const image = post.featuredImage?.url;

  return createPageMetadata({
    title,
    description,
    path: `/blog/${post.slug}`,
    image,
    type: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    keywords: ["blog", post.title, "fisioterapia", "reabilitação"],
  });
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;

  const post = await getPost(slug);

  if (!post) {
    return notFound();
  }

  const sanitizedContent = sanitizeHtml(post.content);

  return (
    <>
      <article aria-labelledby="post-title">
        {/* Hero Section */}
        <div className="p-6">
          <Card>
            <div className="flex flex-col items-center justify-center gap-8 text-center">
              <Badge>
                <time dateTime={post.publishedAt || undefined}>
                  {formatDate(post.publishedAt)}
                </time>
              </Badge>
              <Typography
                id="post-title"
                className="text-white capitalize"
                variant="h1"
              >
                {post.title}
              </Typography>
              {post.featuredImage && (
                <div className="mx-auto mt-4 aspect-video w-full max-w-4xl overflow-hidden rounded-2xl border-2 border-white">
                  <Image
                    src={post.featuredImage.url}
                    alt={post.featuredImage.altText || post.title}
                    width={post.featuredImage.width || 1920}
                    height={post.featuredImage.height || 1080}
                    className="w-full object-cover"
                    priority
                    quality={85}
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1200px"
                  />
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Content Section */}
        <section className="bg-linear-0 from-white via-sky-100 to-white px-6 py-16 lg:py-32">
          <div className="container-ryu">
            <div
              className="prose-content"
              dangerouslySetInnerHTML={{ __html: sanitizedContent }}
              role="region"
              aria-label="Conteúdo do artigo"
            />
          </div>
        </section>
      </article>

      <NewsBlog
        title="Leia Também"
        badge="Relacionados"
        className="via-white"
      />
      <StructuredData data={blogPostingStructuredData(post)} />
    </>
  );
}
