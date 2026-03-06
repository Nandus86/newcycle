"use client";

import * as React from "react";
import useEmblaCarousel, {
  type UseEmblaCarouselType,
} from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import AutoScroll from "embla-carousel-auto-scroll";
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type CarouselApi = UseEmblaCarouselType[1];
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>;
type CarouselOptions = UseCarouselParameters[0];
type CarouselPlugin = UseCarouselParameters[1];

type CarouselProps = {
  opts?: CarouselOptions;
  plugins?: CarouselPlugin;
  orientation?: "horizontal" | "vertical";
  setApi?: (api: CarouselApi) => void;
  autoplay?: boolean | Parameters<typeof Autoplay>[0];
  autoscroll?: boolean | Parameters<typeof AutoScroll>[0];
  ariaLabel?: string;
};

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0];
  api: ReturnType<typeof useEmblaCarousel>[1];
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (index: number) => void;
  canScrollPrev: boolean;
  canScrollNext: boolean;
  selectedIndex: number;
  scrollSnaps: number[];
  carouselId: string;
} & CarouselProps;

const CarouselContext = React.createContext<CarouselContextProps | null>(null);

function useCarousel() {
  const context = React.useContext(CarouselContext);

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />");
  }

  return context;
}

function Carousel({
  orientation = "horizontal",
  opts,
  setApi,
  plugins,
  className,
  children,
  autoplay,
  autoscroll,
  ariaLabel,
  id,
  ...props
}: React.ComponentProps<"div"> & CarouselProps) {
  const generatedId = React.useId();
  const rawId = id ?? generatedId;
  const carouselId = React.useMemo(
    () => rawId.replace(/[^a-zA-Z0-9_-]/g, ""),
    [rawId],
  );
  // Construir array de plugins
  const emblaPlugins = React.useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pluginList: any[] = Array.isArray(plugins)
      ? [...plugins]
      : plugins
        ? [plugins]
        : [];

    if (autoplay) {
      const autoplayOptions =
        typeof autoplay === "object" ? autoplay : { delay: 5000 };
      pluginList.push(Autoplay(autoplayOptions));
    }

    if (autoscroll) {
      const autoscrollOptions =
        typeof autoscroll === "object" ? autoscroll : {};
      pluginList.push(AutoScroll(autoscrollOptions));
    }

    return pluginList;
  }, [plugins, autoplay, autoscroll]);

  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      axis: orientation === "horizontal" ? "x" : "y",
    },
    emblaPlugins,
  );
  const [canScrollPrev, setCanScrollPrev] = React.useState(false);
  const [canScrollNext, setCanScrollNext] = React.useState(false);
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [scrollSnaps, setScrollSnaps] = React.useState<number[]>([]);

  const onSelect = React.useCallback((api: CarouselApi) => {
    if (!api) return;
    setCanScrollPrev(api.canScrollPrev());
    setCanScrollNext(api.canScrollNext());
    setSelectedIndex(api.selectedScrollSnap());
  }, []);

  const scrollPrev = React.useCallback(() => {
    api?.scrollPrev();
  }, [api]);

  const scrollNext = React.useCallback(() => {
    api?.scrollNext();
  }, [api]);

  const scrollTo = React.useCallback(
    (index: number) => {
      api?.scrollTo(index);
    },
    [api],
  );

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollNext();
      }
    },
    [scrollPrev, scrollNext],
  );

  React.useEffect(() => {
    if (!api || !setApi) return;
    setApi(api);
  }, [api, setApi]);

  React.useEffect(() => {
    if (!api) return;

    onSelect(api);
    setScrollSnaps(api.scrollSnapList());
    api.on("reInit", onSelect);
    api.on("select", onSelect);

    return () => {
      api?.off("select", onSelect);
    };
  }, [api, onSelect]);

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        api,
        opts,
        orientation:
          orientation || (opts?.axis === "y" ? "vertical" : "horizontal"),
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext,
        selectedIndex,
        scrollSnaps,
        scrollTo,
        carouselId,
      }}
    >
      <div
        id={carouselId}
        onKeyDownCapture={handleKeyDown}
        className={cn("relative", className)}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        aria-live="polite"
        aria-atomic="false"
        data-slot="carousel"
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  );
}

interface CarouselItemDataProps {
  "data-slide-index"?: number;
  "data-total-slides"?: number;
}

function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  const { carouselRef, orientation, scrollSnaps } = useCarousel();
  const totalSlides = scrollSnaps.length;

  // Clone children and add index prop for aria-label
  const childrenWithIndex = React.Children.map(
    props.children,
    (child, index) => {
      if (React.isValidElement(child)) {
        return React.cloneElement(child, {
          "data-slide-index": index,
          "data-total-slides": totalSlides,
        } as Partial<unknown>);
      }
      return child;
    },
  );

  return (
    <div
      ref={carouselRef}
      className={cn("overflow-hidden", orientation === "vertical" && "h-full")}
      data-slot="carousel-content"
    >
      <div
        className={cn(
          "flex",
          orientation === "horizontal" ? "-ml-4" : "-mt-4 flex-col",
          orientation === "vertical" && "h-full",
          className,
        )}
      >
        {childrenWithIndex}
      </div>
    </div>
  );
}

function CarouselItem({
  className,
  ...props
}: React.ComponentProps<"div"> & CarouselItemDataProps) {
  const { orientation, carouselId } = useCarousel();

  const slideIndex = props["data-slide-index"];
  const totalSlides = props["data-total-slides"];
  const slideId =
    props.id ??
    (typeof slideIndex === "number"
      ? `${carouselId}-slide-${slideIndex}`
      : undefined);

  const ariaLabel =
    slideIndex !== undefined && totalSlides
      ? `Slide ${slideIndex + 1} de ${totalSlides}`
      : undefined;

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={ariaLabel}
      id={slideId}
      data-slot="carousel-item"
      className={cn(
        "min-w-0 shrink-0 grow-0 basis-full",
        orientation === "horizontal" ? "pl-4" : "pt-4",
        className,
      )}
      {...props}
    />
  );
}

function CarouselPrevious({
  className,
  variant = "secondary",
  size = "icon",
  ...props
}: React.ComponentProps<typeof Button>) {
  const { scrollPrev, canScrollPrev, orientation } = useCarousel();

  return (
    <Button
      data-slot="carousel-previous"
      variant={variant}
      size={size}
      className={cn("size-8 md:size-11", className)}
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      {...props}
    >
      {orientation === "vertical" ? (
        <ChevronUp className="size-4" />
      ) : (
        <ChevronLeft className="size-4" />
      )}
      <span className="sr-only">Slide anterior</span>
    </Button>
  );
}

function CarouselNext({
  className,
  variant = "secondary",
  size = "icon",
  ...props
}: React.ComponentProps<typeof Button>) {
  const { scrollNext, canScrollNext, orientation } = useCarousel();

  return (
    <Button
      data-slot="carousel-next"
      variant={variant}
      size={size}
      className={cn("size-8 md:size-11", className)}
      disabled={!canScrollNext}
      onClick={scrollNext}
      {...props}
    >
      {orientation === "vertical" ? (
        <ChevronDown className="size-4" />
      ) : (
        <ChevronRight className="size-4" />
      )}
      <span className="sr-only">Próximo slide</span>
    </Button>
  );
}

function CarouselDots({
  className,
  theme = "default",
  ...props
}: React.ComponentProps<"div"> & {
  theme?: "default" | "dark";
}) {
  const { scrollSnaps, selectedIndex, scrollTo, orientation } = useCarousel();

  const getThemeClasses = (isSelected: boolean) => {
    if (theme === "dark") {
      return isSelected ? "bg-white" : "bg-black/50 hover:bg-white/50";
    }
    return isSelected ? "bg-sky-700" : "bg-zinc-200 hover:bg-sky-700/50";
  };

  return (
    <div
      data-slot="carousel-dots"
      className={cn("flex justify-center gap-2", className)}
      {...props}
    >
      {scrollSnaps.map((_, index) => (
        <button
          key={index}
          type="button"
          className={cn(
            "rounded-full transition-all duration-300",
            orientation === "horizontal"
              ? selectedIndex === index
                ? "h-1.5 w-24"
                : "h-1.5 w-8"
              : selectedIndex === index
                ? "h-24 w-1.5"
                : "h-8 w-1.5",
            getThemeClasses(selectedIndex === index),
          )}
          onClick={() => scrollTo(index)}
          aria-label={`Ir para slide ${index + 1}`}
        />
      ))}
    </div>
  );
}

const THUMB_SIZES = {
  sm: "size-16",
  md: "size-20",
  lg: "size-28",
} as const;

interface CarouselThumbsProps extends React.ComponentProps<"div"> {
  children: React.ReactNode;
  size?: keyof typeof THUMB_SIZES;
  orientation?: "horizontal" | "vertical";
}

const CarouselThumb = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<"button">
>(function CarouselThumb({ className, children, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden rounded-lg bg-white/80 p-0 text-sm transition focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});

function CarouselThumbs({
  className,
  children,
  size = "md",
  orientation = "horizontal",
  ...props
}: CarouselThumbsProps) {
  const { selectedIndex, scrollTo, carouselId, scrollSnaps } = useCarousel();
  const thumbItems = React.Children.toArray(children);

  if (thumbItems.length === 0) {
    return null;
  }

  const sizeClass = THUMB_SIZES[size];

  return (
    <div
      data-slot="carousel-thumbs"
      className={cn(
        "flex flex-wrap items-center justify-center gap-3",
        orientation === "vertical" && "flex-col",
        className,
      )}
      role="tablist"
      aria-orientation={orientation}
      {...props}
    >
      {thumbItems.map((child, index) => {
        if (!React.isValidElement(child)) {
          return child;
        }

        type ThumbElementProps = React.ComponentProps<"button"> & {
          className?: string;
          ["aria-label"]?: string;
          ["data-active"]?: string;
        };

        const element = child as React.ReactElement<ThumbElementProps>;
        const isActive = index === selectedIndex;
        const tabId = element.props.id ?? `${carouselId}-thumb-${index}`;
        const slideDomId =
          index < scrollSnaps.length
            ? `${carouselId}-slide-${index}`
            : undefined;

        const handleClick = (
          event: React.MouseEvent<HTMLButtonElement, MouseEvent>,
        ) => {
          element.props.onClick?.(event);
          if (!event.defaultPrevented) {
            scrollTo(index);
          }
        };

        return React.cloneElement(element, {
          onClick: handleClick,
          className: cn(
            sizeClass,
            isActive ? "opacity-100" : "opacity-50 hover:opacity-100",
            element.props.className,
          ),
          id: tabId,
          role: "tab",
          tabIndex: isActive ? 0 : -1,
          "data-active": isActive ? "" : undefined,
          "aria-selected": isActive,
          "aria-controls": slideDomId,
          "aria-label":
            element.props["aria-label"] ?? `Ir para slide ${index + 1}`,
        });
      })}
    </div>
  );
}

export {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselDots,
  CarouselThumbs,
  CarouselThumb,
};
