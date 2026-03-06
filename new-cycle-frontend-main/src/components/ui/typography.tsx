import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { montserrat, raleway } from "@/lib/fonts"; // Importa a fonte Raleway

import { cn } from "@/lib/utils";

const typographyVariants = cva("", {
  variants: {
    variant: {
      default: "text-base font-normal leading-relaxed",
      h1: "scroll-m-20 text-3xl font-bold tracking-tight leading-none sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl",
      h2: "scroll-m-20 text-2xl font-bold tracking-tight leading-tight sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl",
      h3: "scroll-m-20 text-xl font-semibold tracking-tight sm:text-2xl md:text-3xl lg:text-4xl",
      h4: "scroll-m-20 text-lg font-semibold tracking-tight sm:text-xl md:text-2xl lg:text-3xl",
      h5: "scroll-m-20 text-base font-semibold tracking-tight sm:text-lg md:text-xl",
      h6: "scroll-m-20 text-base font-semibold tracking-tight sm:text-lg",
      p: "text-sm leading-relaxed sm:text-base md:leading-7",
      span: "text-sm font-normal sm:text-base",
    },
    font: {
      default: montserrat.className,
      raleway: raleway.className,
      montserrat: montserrat.className,
    },
  },
  defaultVariants: {
    variant: "default",
    font: "default",
  },
});

interface TypographyProps
  extends VariantProps<typeof typographyVariants>,
    React.HTMLAttributes<HTMLElement> {
  className?: string;
  children?: React.ReactNode;
}

function Typography({
  className,
  variant = "default",
  font = "default",
  children,
  ...props
}: TypographyProps) {
  const getElement = (variant: string) => {
    const elementMap: Record<string, React.ElementType> = {
      default: "p",
      h1: "h1",
      h2: "h2",
      h3: "h3",
      h4: "h4",
      h5: "h5",
      h6: "h6",
      p: "p",
      span: "span",
    };
    return elementMap[variant] || "p";
  };

  const Element = getElement(variant || "default");

  if (variant?.startsWith("h")) font = "raleway";

  return React.createElement(
    Element,
    {
      className: cn(typographyVariants({ variant, font }), className),
      ...props,
    },
    children,
  );
}

export { Typography, typographyVariants };
