import { Typography } from "../ui/typography";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface CardHistoryProps {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  orientation?: "left" | "right";
  className?: string;
  isFirstCard?: boolean;
}

export function CardHistory({
  title,
  description,
  image,
  imageAlt,
  orientation = "left",
  className,
  isFirstCard = false,
}: CardHistoryProps) {
  return (
    <div
      className={cn(
        "flex w-full flex-col-reverse items-center gap-6 rounded-2xl bg-white p-4 shadow-[0_0_3px_rgba(0,0,0,0.1)] md:p-8",
        orientation === "left" ? "md:flex-row" : "md:flex-row-reverse",
        className,
      )}
    >
      <div className="flex-1">
        <Typography variant="h3" className="md:[&]:text-5xl">
          {title}
        </Typography>
        <Typography variant="p" className="mt-4 md:[&]:text-lg">
          {description}
        </Typography>
      </div>
      <Image
        src={image}
        width={400}
        height={300}
        alt={imageAlt}
        sizes="(max-width: 768px) 100vw, 400px"
        loading={isFirstCard ? "eager" : "lazy"}
        priority={isFirstCard}
        quality={80}
        className="w-full rounded-2xl md:w-auto"
      />
    </div>
  );
}
