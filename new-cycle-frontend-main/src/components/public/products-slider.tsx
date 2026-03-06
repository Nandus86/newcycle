import type { Product } from "@/types/product";
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import { ProductCard } from "./product-card";

interface ProductsSliderProps {
  products: Product[];
}

export function ProductsSlider({ products }: ProductsSliderProps) {
  return (
    <Carousel
      autoplay
      opts={{
        align: "start",
        loop: true,
        skipSnaps: false,
      }}
      ariaLabel="Produtos ideais para um centro de reabilitação"
    >
      <CarouselContent className="-ml-2 md:-ml-4">
        {products.map((product, index) => (
          <CarouselItem
            key={product.id}
            className="w-[270px] basis-auto pl-2 md:w-[350px] md:pl-6"
          >
            <ProductCard product={product} index={index} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="mt-4 flex items-center justify-end gap-4 md:justify-between">
        <CarouselDots className="hidden md:flex" />
        <div className="flex gap-2">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </div>
    </Carousel>
  );
}
