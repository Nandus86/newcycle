"use client";

import { CardHistory } from "@/components/public/card-history";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

interface HistoryEvent {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

interface HistoryTimelineProps {
  events: HistoryEvent[];
}

export function HistoryTimeline({ events }: HistoryTimelineProps) {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const elements = itemRefs.current.filter((ref): ref is HTMLDivElement =>
      Boolean(ref),
    );

    if (elements.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries.reduce<IntersectionObserverEntry | null>(
          (current, entry) => {
            if (
              !current ||
              entry.intersectionRatio > current.intersectionRatio
            ) {
              return entry;
            }
            return current;
          },
          null,
        );

        if (mostVisible?.target) {
          const indexAttr = mostVisible.target.getAttribute("data-index");
          if (indexAttr) {
            setActiveIndex(Number.parseInt(indexAttr, 10));
          }
        }
      },
      {
        root: null,
        rootMargin: "-35% 0px -35% 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );

    elements.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
    };
  }, [events.length]);

  return (
    <div className="relative flex flex-col gap-12">
      {events.map((event, index) => {
        const isActive = index === activeIndex;
        const isPast = index < activeIndex;

        return (
          <div
            key={event.title}
            ref={(ref) => {
              itemRefs.current[index] = ref;
            }}
            data-index={index}
            className="relative"
          >
            <div className="sticky top-12 flex gap-4">
              <div className="flex flex-col items-center gap-4">
                <div
                  className={cn(
                    "w-1 flex-1 rounded-full bg-zinc-200 transition-colors",
                    index === 0 && "opacity-0",
                    (isActive || isPast) && "bg-sky-600",
                  )}
                />
                <div
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-full bg-zinc-300 transition-colors",
                    (isActive || isPast) && "bg-sky-600",
                  )}
                >
                  <div
                    className={cn(
                      "size-2 rounded-full bg-white transition-opacity",
                      !isActive && !isPast && "opacity-70",
                    )}
                  />
                </div>
                <div
                  className={cn(
                    "w-1 flex-1 rounded-full bg-zinc-300 transition-colors",
                    index === events.length - 1 && "opacity-0",
                    (isActive || isPast) && "bg-sky-600",
                  )}
                />
              </div>
              <CardHistory
                title={event.title}
                description={event.description}
                image={event.image}
                imageAlt={event.imageAlt}
                isFirstCard={index === 0}
                orientation="left"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
