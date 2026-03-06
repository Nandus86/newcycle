import { socialIcons } from "@/lib/menus";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";

const socialIconVariants = cva(
  "inline-flex items-center justify-center transition-all outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        icon: "hover:opacity-80",
        circle: "rounded-full",
        outline: "rounded-full border-2",
        solid: "rounded-full",
      },
      color: {
        sky: "",
        dark: "",
        white: "",
        muted: "",
      },
      size: {
        sm: "size-8",
        default: "size-10",
        lg: "size-12",
      },
    },
    compoundVariants: [
      // Icon variant colors
      {
        variant: "icon",
        color: "sky",
        className: "text-sky-700 hover:text-sky-600 focus-visible:ring-sky-700",
      },
      {
        variant: "icon",
        color: "dark",
        className:
          "text-zinc-900 hover:text-zinc-700 focus-visible:ring-zinc-900",
      },
      {
        variant: "icon",
        color: "white",
        className: "text-white hover:text-zinc-200 focus-visible:ring-white",
      },
      {
        variant: "icon",
        color: "muted",
        className:
          "text-zinc-500 hover:text-zinc-400 focus-visible:ring-zinc-500",
      },

      // Circle variant colors
      {
        variant: "circle",
        color: "sky",
        className:
          "bg-sky-700 text-white hover:bg-sky-600 focus-visible:ring-sky-700",
      },
      {
        variant: "circle",
        color: "dark",
        className:
          "bg-zinc-900 text-white hover:bg-zinc-800 focus-visible:ring-zinc-900",
      },
      {
        variant: "circle",
        color: "white",
        className:
          "bg-white text-zinc-900 hover:bg-zinc-100 focus-visible:ring-white",
      },
      {
        variant: "circle",
        color: "muted",
        className:
          "bg-zinc-200 text-zinc-700 hover:bg-zinc-300 focus-visible:ring-zinc-400",
      },

      // Outline variant colors
      {
        variant: "outline",
        color: "sky",
        className:
          "border-sky-700 text-sky-700 hover:bg-sky-50 focus-visible:ring-sky-700",
      },
      {
        variant: "outline",
        color: "dark",
        className:
          "border-zinc-900 text-zinc-900 hover:bg-zinc-50 focus-visible:ring-zinc-900",
      },
      {
        variant: "outline",
        color: "white",
        className:
          "border-white text-white hover:bg-white/10 focus-visible:ring-white",
      },
      {
        variant: "outline",
        color: "muted",
        className:
          "border-zinc-400 text-zinc-600 hover:bg-zinc-50 focus-visible:ring-zinc-400",
      },

      // Solid variant colors
      {
        variant: "solid",
        color: "sky",
        className:
          "bg-sky-100 text-sky-700 hover:bg-sky-200 focus-visible:ring-sky-700",
      },
      {
        variant: "solid",
        color: "dark",
        className:
          "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 focus-visible:ring-zinc-900",
      },
      {
        variant: "solid",
        color: "white",
        className:
          "bg-white/20 text-white hover:bg-white/30 focus-visible:ring-white",
      },
      {
        variant: "solid",
        color: "muted",
        className:
          "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 focus-visible:ring-zinc-400",
      },
    ],
    defaultVariants: {
      variant: "icon",
      color: "sky",
      size: "default",
    },
  },
);

const iconSizeVariants = cva("", {
  variants: {
    size: {
      sm: "size-4",
      default: "size-5",
      lg: "size-6",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

interface SocialIconsProps extends VariantProps<typeof socialIconVariants> {
  className?: string;
  iconClassName?: string;
}

export function SocialIcons({
  variant = "icon",
  color = "sky",
  size = "default",
  className,
  iconClassName,
}: SocialIconsProps) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {socialIcons.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            href={item.href}
            key={item.label}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            className={cn(socialIconVariants({ variant, color, size }))}
          >
            <Icon className={cn(iconSizeVariants({ size }), iconClassName)} />
          </Link>
        );
      })}
    </div>
  );
}
