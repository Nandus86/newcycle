"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FilterX } from "lucide-react";
import Link from "next/link";

interface BlogToolbarProps {
  titleFilter: string;
  onCreatePost: string;
  onTitleChange: (value: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export function BlogToolbar({
  titleFilter,
  onTitleChange,
  onClearFilters,
  onCreatePost,
  hasActiveFilters,
}: BlogToolbarProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Input
          placeholder="Buscar por título..."
          value={titleFilter}
          onChange={(e) => onTitleChange(e.target.value)}
          className="w-full lg:w-[300px]"
          aria-label="Buscar posts por título"
        />

        {hasActiveFilters && (
          <Button
            variant="destructive"
            size="sm"
            onClick={onClearFilters}
            className="px-2"
            aria-label="Limpar todos os filtros"
          >
            <FilterX className="mr-1 size-5" />
          </Button>
        )}
      </div>
      <Button asChild size={"sm"} aria-label="Criar post">
        <Link href={onCreatePost}>Adicionar post</Link>
      </Button>
    </>
  );
}
