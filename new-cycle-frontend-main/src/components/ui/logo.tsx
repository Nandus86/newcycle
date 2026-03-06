import Image from "next/image";
import Link from "next/link";
import { assets } from "@/lib/media/assets";
import { cn } from "@/lib/utils";

type LogoVariant = "colored" | "white" | "lion" | "grupo";

interface LogoProps {
  variant?: LogoVariant;
  asLink?: boolean;
  className?: string;
  width?: number;
  height?: number;
  alt?: string;
  preload?: boolean;
}

export function Logo({
  variant = "colored",
  asLink = true,
  className,
  width,
  height,
  alt,
  preload = false,
}: LogoProps) {
  const defaultDimensions = {
    colored: { width: 130, height: 56 },
    white: { width: 120, height: 52 },
    lion: { width: 120, height: 52 },
    grupo: { width: 120, height: 35 },
  };

  const dimensions = {
    width: width ?? defaultDimensions[variant].width,
    height: height ?? defaultDimensions[variant].height,
  };

  const logoImage = (
    <Image
      src={assets.logos[variant]}
      width={dimensions.width}
      height={dimensions.height}
      alt={alt || "Logo New Cycle Reabilitação"}
      className={cn("transition-all hover:opacity-80", className)}
      priority={preload}
    />
  );

  if (asLink) {
    return <Link href="/">{logoImage}</Link>;
  }

  return logoImage;
}
