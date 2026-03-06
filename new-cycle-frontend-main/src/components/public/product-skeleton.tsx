"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface ProductSkeletonProps {
  items?: number;
  className?: string;
  cardClassName?: string;
}

export function ProductSkeleton({
  items = 4,
  className,
  cardClassName,
}: ProductSkeletonProps) {
  return (
    <div className={cn("grid grid-cols-1 gap-6 md:grid-cols-2", className)}>
      {Array.from({ length: items }).map((_, index) => (
        <article
          key={index}
          className={cn(
            "flex h-full flex-col gap-4 rounded-2xl border border-zinc-300 bg-zinc-100 p-6",
            cardClassName,
          )}
        >
          <div className="h-11 space-y-2">
            <Skeleton className="h-4 w-full bg-zinc-300" />
            <Skeleton className="h-4 w-3/4 bg-zinc-300" />
          </div>

          <Skeleton className="aspect-square w-full rounded-2xl bg-zinc-300" />

          <Skeleton className="h-10 w-full rounded-lg bg-zinc-300" />
        </article>
      ))}
    </div>
  );
}
