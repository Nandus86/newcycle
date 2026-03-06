import { Typography } from "../ui/typography";
import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface CardWhyProps {
  title: string;
  description: string;
  bullets?: Array<{
    icon: LucideIcon;
    text: string;
  }>;
  image: string;
  imageAlt: string;
  orientation?: "left" | "right";
  className?: string;
  isFirstCard?: boolean;
}

export function CardWhy({
  title,
  description,
  bullets,
  image,
  imageAlt,
  orientation = "left",
  className,
  isFirstCard = false,
}: CardWhyProps) {
  return (
    <div
      className={cn(
        "flex w-full flex-col-reverse items-center gap-6 rounded-2xl bg-white p-4 shadow-[0_0_3px_rgba(0,0,0,0.1)] md:sticky md:top-12 md:p-8",
        orientation === "left" ? "md:flex-row" : "md:flex-row-reverse",
        className,
      )}
    >
      <div className="flex-1">
        <Typography variant="h3">{title}</Typography>
        <Typography variant="p" className="mt-4">
          {description}
        </Typography>
        {bullets && (
          <ul
            className="mt-6 flex flex-col gap-3"
            aria-label="Benefícios do serviço"
          >
            {bullets.map((bullet) => {
              const Icon = bullet.icon;
              return (
                <li key={bullet.text} className="flex items-center gap-3">
                  <div className="flex items-center justify-center rounded-xl bg-sky-50 p-3 shadow-inner shadow-sky-600/30">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <Typography variant="span">{bullet.text}</Typography>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <Image
        src={image}
        width={350}
        height={350}
        alt={imageAlt}
        sizes="(max-width: 768px) 100vw, 350px"
        loading={isFirstCard ? "eager" : "lazy"}
        priority={isFirstCard}
        quality={80}
        className="w-full md:w-auto"
      />
    </div>
  );
}
