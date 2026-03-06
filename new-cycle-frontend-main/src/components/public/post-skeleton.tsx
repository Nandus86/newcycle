"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface PostSkeletonProps {
  items?: number;
  className?: string;
}

export function PostSkeleton({ items = 6, className }: PostSkeletonProps) {
  return (
    <div className={cn("grid grid-cols-1 gap-6 md:grid-cols-3", className)}>
      {Array.from({ length: items }).map((_, index) => (
        <article
          key={index}
          className="flex h-full flex-col gap-6 rounded-2xl border border-zinc-200 bg-white p-6"
        >
          <Skeleton className="aspect-video w-full rounded-2xl bg-zinc-300" />

          <Skeleton className="h-6 w-24 rounded-full bg-zinc-300" />

          <div className="space-y-2">
            <Skeleton className="h-5 w-full bg-zinc-300" />
            <Skeleton className="h-5 w-3/4 bg-zinc-300" />
          </div>

          <div className="space-y-2">
            <Skeleton className="h-4 w-full bg-zinc-300" />
            <Skeleton className="h-4 w-full bg-zinc-300" />
            <Skeleton className="h-4 w-2/3 bg-zinc-300" />
          </div>
        </article>
      ))}
    </div>
  );
}
