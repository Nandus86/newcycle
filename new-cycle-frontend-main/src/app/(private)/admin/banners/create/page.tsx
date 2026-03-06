"use client";

import * as React from "react";
import { BannerForm } from "@/components/forms/banner-form";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export default function CreateBannerPage() {
  return (
    <div className="flex flex-1 flex-col gap-8">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Banners", href: "/admin/banners" },
            { label: "Novo Banner" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Novo Banner
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Selecione uma imagem e configure o link do banner
          </Typography>
        </div>
      </Card>

      <BannerForm />
    </div>
  );
}
