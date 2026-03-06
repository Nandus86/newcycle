import { Badge } from "../ui/badge";
import { Typography } from "../ui/typography";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const sectionTitleVariants = cva("flex flex-col gap-6 max-w-3xl", {
  variants: {
    variant: {
      white: "",
      dark: "",
    },
    orientation: {
      left: "items-start justify-start text-left mr-auto",
      right: "items-end justify-end text-right ml-auto",
      center: "items-center justify-center text-center mx-auto",
    },
  },
  defaultVariants: {
    variant: "white",
    orientation: "center",
  },
});

const titleVariants = cva("", {
  variants: {
    variant: {
      white: "text-zinc-950",
      dark: "text-white",
    },
  },
  defaultVariants: {
    variant: "white",
  },
});

const descriptionVariants = cva("text-base lg:text-lg", {
  variants: {
    variant: {
      white: "text-zinc-950",
      dark: "text-white",
    },
  },
  defaultVariants: {
    variant: "white",
  },
});

interface SectionTitleProps extends VariantProps<typeof sectionTitleVariants> {
  id?: string;
  badge?: string;
  title: string;
  description?: string;
  className?: string;
  variant?: "white" | "dark";
}

export function SectionTitle({
  id,
  badge,
  title,
  description,
  variant = "white",
  orientation,
  className,
}: SectionTitleProps) {
  return (
    <div
      className={cn(sectionTitleVariants({ variant, orientation }), className)}
    >
      {badge && (
        <Badge role="status" aria-label="Categoria da seção">
          <Typography
            font="raleway"
            variant="span"
            className="text-xs font-semibold lg:text-sm"
          >
            {badge}
          </Typography>
        </Badge>
      )}
      <div className="flex flex-col gap-4">
        <Typography
          variant="h2"
          id={id}
          className={cn(titleVariants({ variant }))}
        >
          {title}
        </Typography>
        {description && (
          <Typography
            variant="p"
            className={cn(descriptionVariants({ variant }))}
          >
            {description}
          </Typography>
        )}
      </div>
    </div>
  );
}
