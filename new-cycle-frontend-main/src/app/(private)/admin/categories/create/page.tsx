"use client";

import * as React from "react";
import { CategoryForm } from "@/components/forms/category-form";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export default function CreateCategoryPage() {
  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Categorias", href: "/admin/categories" },
            { label: "Nova Categoria" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Nova Categoria
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Preencha as informações abaixo para criar uma nova categoria
          </Typography>
        </div>
      </Card>

      <CategoryForm />
    </div>
  );
}
