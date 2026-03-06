"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function GalleryToolbar() {
  return (
    <div className="flex items-center justify-between">
      <div className="flex-1"></div>
      <Button asChild size="sm">
        <Link href="/admin/gallery/create">
          <Plus className="mr-2 h-4 w-4" />
          Adicionar Imagem
        </Link>
      </Button>
    </div>
  );
}
