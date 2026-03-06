import * as React from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Badge } from "./badge";
import { Typography, typographyVariants } from "./typography";

type HeadingVariant = Extract<
  VariantProps<typeof typographyVariants>["variant"],
  "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
>;

interface CardProps {
  title?: string;
  badge?: string;
  orientation?: "left" | "center" | "right";
  titleVariant?: HeadingVariant;
  titleId?: string;
}

const cardVariants = cva("rounded-2xl p-8 lg:p-16", {
  variants: {
    variant: {
      default: "bg-card-gradient",
      dark: "bg-card-gradient-dark",
      error: "bg-card-gradient-error",
      success: "bg-card-gradient-success",
      bullets: "bg-card-bullets",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const cardHeaderVariants = cva("container-ryu flex flex-col gap-6", {
  variants: {
    orientation: {
      left: "items-start text-left",
      center: "items-center justify-center text-center",
      right: "items-end text-right",
    },
  },
  defaultVariants: {
    orientation: "center",
  },
});

export function Card({
  children,
  className,
  variant,
  title,
  badge,
  orientation = "center",
  titleVariant = "h2",
  titleId,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> &
  CardProps) {
  return (
    <div className={cn(cardVariants({ variant }), className)} {...props}>
      {title && (
        <div className={cn(cardHeaderVariants({ orientation }))}>
          {badge && <Badge>{badge}</Badge>}
          <Typography
            className="text-white capitalize"
            variant={titleVariant}
            id={titleId}
          >
            {title}
          </Typography>
        </div>
      )}
      {children}
    </div>
  );
}
