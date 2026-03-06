"use client";

import * as React from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { BlogForm } from "@/components/forms/blog-form";
import { getPostAction } from "@/app/actions/posts";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Loader2 } from "lucide-react";
import type { Post } from "@/types/post";

interface EditPostPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function EditPostPage({ params }: EditPostPageProps) {
  const router = useRouter();
  const [post, setPost] = React.useState<Post | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [postId, setPostId] = React.useState<string>("");

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const resolvedParams = await params;
        setPostId(resolvedParams.id);

        const postResponse = await getPostAction({ id: resolvedParams.id });

        if (postResponse.success && postResponse.data) {
          setPost(postResponse.data);
        } else {
          console.error("Erro ao carregar post:", postResponse);
          toast.error(postResponse.message || "Erro ao carregar post");
          router.push("/admin/blog");
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        toast.error("Erro ao carregar dados");
        router.push("/admin/blog");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [params, router]);

  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Blog", href: "/admin/blog" },
            {
              label: post?.title || "...",
              href: post ? `/admin/blog/${postId}` : undefined,
            },
            { label: "Editar" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Editar Post
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Atualize as informações do post{" "}
            <strong>{post?.title || "Carregando..."}</strong>
          </Typography>
        </div>
      </Card>

      {isLoading || !post ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <BlogForm initialData={post} postId={postId} />
      )}
    </div>
  );
}
