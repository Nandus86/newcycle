"use client";

import { BlogForm } from "@/components/forms/blog-form";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export default function CreateBlogPage() {
  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Blog", href: "/admin/blog" },
            { label: "Novo Post" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Novo Post
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Preencha as informações abaixo para criar um novo post
          </Typography>
        </div>
      </Card>

      <BlogForm />
    </div>
  );
}
