"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { useResourceList } from "@/hooks/use-resource-list";
import { Typography } from "@/components/ui/typography";
import type { Post } from "@/types/post";
import { listPostsAction, type ListPostsInput } from "@/app/actions/posts";
import { PostCard } from "@/components/public/post-card";
import { PostSkeleton } from "@/components/public/post-skeleton";
import { PaginationControls } from "@/components/public/pagination-controls";

const searchFormSchema = z.object({
  title: z.string(),
});

type SearchFormValues = z.infer<typeof searchFormSchema>;

interface PostsFiltersWithStatus {
  title: string;
  status: "PUBLISHED";
}

interface BlogPageClientProps {
  initialPage?: number;
}

export function BlogPageClient({ initialPage = 1 }: BlogPageClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const form = useForm<SearchFormValues>({
    resolver: zodResolver(searchFormSchema),
    defaultValues: {
      title: "",
    },
  });

  const {
    data: posts,
    isLoading,
    pagination,
    filters,
    handlers,
  } = useResourceList<Post, PostsFiltersWithStatus, ListPostsInput>(
    listPostsAction,
    {
      initialPageSize: 6,
      initialPage:
        Number.isFinite(initialPage) && initialPage > 0
          ? Math.floor(initialPage)
          : 1,
      initialFilters: {
        title: "",
        status: "PUBLISHED",
      },
    },
  );

  const handleSearch = (values: SearchFormValues) => {
    handlers.handleFilterChange("title", values.title);
  };

  const handleClearSearch = () => {
    form.reset({ title: "" });
    handlers.handleClearFilters();
  };

  const hasActiveSearch = Boolean(filters.title);

  const handlePreviousPage = () => {
    if (pagination.currentPage > 1) {
      handlers.handlePaginationChange(
        pagination.currentPage - 1,
        pagination.pageSize,
      );
    }
  };

  const handleNextPage = () => {
    if (pagination.currentPage < pagination.totalPages) {
      handlers.handlePaginationChange(
        pagination.currentPage + 1,
        pagination.pageSize,
      );
    }
  };

  const canGoPrev = pagination.currentPage > 1;
  const canGoNext = pagination.currentPage < pagination.totalPages;

  React.useEffect(() => {
    const desiredPage =
      pagination.currentPage > 1 ? String(pagination.currentPage) : null;
    const currentPageParam = searchParams.get("page");

    if (
      desiredPage === currentPageParam ||
      (!desiredPage && !currentPageParam)
    ) {
      return;
    }

    const nextSearchParams = new URLSearchParams(searchParams);

    if (desiredPage) {
      nextSearchParams.set("page", desiredPage);
    } else {
      nextSearchParams.delete("page");
    }

    const search = nextSearchParams.toString();
    const url = search ? `${pathname}?${search}` : pathname;
    router.replace(url, { scroll: false });
  }, [pagination.currentPage, pathname, router, searchParams]);

  return (
    <>
      <div className="p-6">
        <Card
          title="Atualize Seus Conhecimentos em Fisioterapia"
          badge="Blog"
          titleVariant="h1"
        >
          <Typography
            variant="p"
            className="mx-auto mt-4 max-w-2xl text-center text-white lg:!text-lg"
          >
            Artigos, dicas e novidades sobre fisioterapia, reabilitação e
            qualidade de vida. Conteúdo especializado para profissionais e
            pacientes.
          </Typography>
        </Card>
      </div>

      <section className="bg-linear-0 from-white via-sky-100 to-white px-6 py-16 lg:py-32">
        <div className="container-ryu flex flex-col gap-12">
          <aside className="w-full">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleSearch)}
                className="flex items-center gap-2"
              >
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input
                          className="bg-white"
                          placeholder="Pesquise por título..."
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button type="submit" size="sm">
                  Pesquisar
                </Button>
                {hasActiveSearch && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleClearSearch}
                  >
                    Limpar pesquisa
                  </Button>
                )}
              </form>
            </Form>
          </aside>

          <div className="flex flex-1 flex-col gap-8">
            <div aria-live="polite" aria-busy={isLoading}>
              {isLoading ? (
                <PostSkeleton />
              ) : posts.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  {posts.map((post, index) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      index={index}
                      titleHierarchy="h2"
                    />
                  ))}
                </div>
              ) : (
                <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed bg-zinc-50 p-12">
                  <Typography
                    variant="h2"
                    className="text-center text-zinc-600"
                  >
                    Nenhum post encontrado
                  </Typography>
                  <Typography variant="p" className="text-center text-zinc-500">
                    Ajuste a pesquisa ou volte mais tarde para novos conteúdos
                  </Typography>
                </div>
              )}
            </div>

            {posts.length > 0 && (
              <PaginationControls
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                canGoPrevious={canGoPrev}
                canGoNext={canGoNext}
                onPrevious={handlePreviousPage}
                onNext={handleNextPage}
                isLoading={isLoading}
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
