"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import type { Product } from "@/types/product";

interface ButtonAddToCartProps {
  product: Product;
  className?: string;
  addText?: string;
  addedText?: string;
}

export function ButtonAddToCart({
  product,
  className,
  addText = "Adicionar a cotação",
  addedText = "Ver cotação",
}: ButtonAddToCartProps) {
  const { addToCart, isInCart, openCart } = useCart();
  const [isAdding, setIsAdding] = React.useState(false);

  const inCart = isInCart(product.id);

  const handleClick = async () => {
    // Se produto já está no carrinho, abre o carrinho
    if (inCart) {
      openCart();
      return;
    }

    // Caso contrário, adiciona ao carrinho
    setIsAdding(true);

    addToCart(
      {
        id: product.id,
        name: product.name,
        slug: product.slug,
        featuredImageUrl: product.featuredImage?.url,
      },
      1,
    );

    // Debounce visual para evitar spam
    await new Promise((resolve) => setTimeout(resolve, 300));
    setIsAdding(false);
    toast.success("Produto adicionado a cotação");
  };

  return (
    <Button
      onClick={handleClick}
      disabled={isAdding}
      variant={inCart ? "secondary" : "default"}
      className={className}
    >
      {isAdding ? "Adicionando..." : inCart ? addedText : addText}
    </Button>
  );
}
