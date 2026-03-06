import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

const breadcrumbVariants = cva("flex items-center font-semibold", {
  variants: {
    variant: {
      default: [
        "[&_a]:text-muted-foreground [&_a]:hover:text-foreground",
        "[&_span]:text-muted-foreground",
        "[&_span[data-current='true']]:text-foreground [&_span[data-current='true']]:font-medium",
        "[&_svg]:text-muted-foreground",
      ],
      light: [
        "[&_a]:text-zinc-50 [&_a]:hover:text-white",
        "[&_span]:text-zinc-300",
        "[&_span[data-current='true']]:text-white [&_span[data-current='true']]:font-normal",
        "[&_svg]:text-zinc-300",
      ],
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

interface BreadcrumbProps extends VariantProps<typeof breadcrumbVariants> {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, variant, className }: BreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(breadcrumbVariants({ variant }), className)}
    >
      <ol className="flex items-center gap-2">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className="flex items-center gap-2">
              {item.href && !isLast ? (
                <Link href={item.href} className="text-sm transition-colors">
                  {item.label}
                </Link>
              ) : (
                <span className="text-sm" data-current={isLast}>
                  {item.label}
                </span>
              )}

              {!isLast && <ChevronRight className="h-4 w-4" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
