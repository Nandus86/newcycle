import { listPostsAction } from "@/app/actions/posts";
import { BlogPageClient } from "./blog-page-client";
import { StructuredData } from "@/components/shared/structured-data";
import {
  blogCollectionStructuredData,
  createPageMetadata,
  seoConfig,
} from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Conteúdos Sobre Fisioterapia e Reabilitação",
  description:
    "Artigos preparados por especialistas em reabilitação, fisioterapia, inovação clínica e histórias de quem transforma vidas com a New Cycle.",
  path: "/blog",
  keywords: [
    "blog de fisioterapia",
    "conteúdos reabilitação",
    "new cycle blog",
    "fisioterapia neurológica",
  ],
  alternates: {
    canonical: `${seoConfig.siteUrl}/blog`,
  },
});

interface BlogPageProps {
  searchParams?: Promise<{
    page?: string;
  }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const initialPage = getInitialPage(resolvedSearchParams?.page);
  const postsResponse = await listPostsAction({
    status: "PUBLISHED",
    take: 10,
  });

  const posts = postsResponse.success ? (postsResponse.data?.posts ?? []) : [];

  return (
    <>
      <BlogPageClient initialPage={initialPage} />
      <StructuredData data={blogCollectionStructuredData(posts)} />
    </>
  );
}

function getInitialPage(pageParam?: string) {
  const parsedPage = Number.parseInt(pageParam || "", 10);
  return Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
}
