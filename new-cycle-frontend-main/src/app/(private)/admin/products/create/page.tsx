"use client";

import { ProductForm } from "@/components/forms/product-form";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export default function CreateProductPage() {
  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Produtos", href: "/admin/products" },
            { label: "Novo Produto" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Novo Produto
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Preencha as informações abaixo para criar um novo produto
          </Typography>
        </div>
      </Card>

      <ProductForm />
    </div>
  );
}
