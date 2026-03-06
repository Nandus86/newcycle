import { Button } from "@/components/ui/button";
import { SectionTitle } from "../section-title";
import Link from "next/link";
import { listPostsAction } from "@/app/actions/posts";
import { PostCard } from "../post-card";
import { cn } from "@/lib/utils";

interface NewsBlogProps {
  title?: string;
  badge?: string;
  className?: string;
}

export async function NewsBlog({
  title = "Conteúdo que Transforma Prática em Resultado",
  badge = "Blog",
  className,
}: NewsBlogProps) {
  const response = await listPostsAction({
    status: "PUBLISHED",
    orderByPublishedAt: "desc",
    take: 3,
  });

  const posts = response.success ? response.data?.posts || [] : [];

  if (posts.length === 0) {
    return null;
  }

  return (
    <section
      id="news-blog"
      aria-labelledby="news-blog-heading"
      className={cn(
        "bg-linear-0 from-white via-sky-100 to-white px-6 py-16 lg:py-32",
        className,
      )}
    >
      <div className="container-ryu flex flex-col items-center gap-24">
        <div className="flex w-full flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <SectionTitle
            id="news-blog-heading"
            title={title}
            badge={badge}
            orientation="left"
          />
          <Button asChild variant="secondary">
            <Link href="/blog">Ver tudo</Link>
          </Button>
        </div>
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => {
            return (
              <li key={post.id} className="list-none">
                <PostCard post={post} index={index} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
