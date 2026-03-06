"use client";

import * as React from "react";
import Image from "next/image";
import { ImageOff, Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import type { CartItem as CartItemType } from "@/types/cart";
import { useCart } from "@/hooks/use-cart";
import { Avatar } from "../ui/avatar";

interface CartItemProps {
  item: CartItemType;
}

export function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeFromCart } = useCart();
  const [isUpdating, setIsUpdating] = React.useState(false);

  const handleDecrement = async () => {
    setIsUpdating(true);
    updateQuantity(item.productId, item.quantity - 1);
    await new Promise((resolve) => setTimeout(resolve, 200));
    setIsUpdating(false);
  };

  const handleIncrement = async () => {
    setIsUpdating(true);
    updateQuantity(item.productId, item.quantity + 1);
    await new Promise((resolve) => setTimeout(resolve, 200));
    setIsUpdating(false);
  };

  const handleRemove = () => {
    removeFromCart(item.productId);
  };

  return (
    <div className="flex gap-3 rounded-xl border p-2">
      {/* Imagem do Produto */}
      <Avatar className="flex size-14 items-center justify-center border border-zinc-200 bg-zinc-100">
        {item.product.featuredImageUrl ? (
          <Image
            src={item.product.featuredImageUrl}
            alt={item.product.name}
            fill
            sizes="56px"
            className="object-contain"
          />
        ) : (
          <ImageOff className="size-6 text-zinc-400" />
        )}
      </Avatar>

      {/* Informações do Produto */}
      <div className="flex flex-1 flex-col justify-center">
        <Typography
          variant="h4"
          className="line-clamp-2 text-sm! leading-none font-semibold"
        >
          {item.product.name}
        </Typography>

        {/* Controles de Quantidade */}
        <div className="mt-2 flex items-center justify-between">
          <div className="border-input bg-background flex h-5 items-center rounded-md border">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="hover:bg-accent size-5 shrink-0 rounded-l-md rounded-r-none"
              onClick={handleDecrement}
              disabled={item.quantity <= 1 || isUpdating}
            >
              <Minus className="size-3" />
            </Button>
            <div className="flex w-10 items-center justify-center px-2">
              <span className="text-sm font-medium">{item.quantity}</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="hover:bg-accent size-5 shrink-0 rounded-l-none rounded-r-md"
              onClick={handleIncrement}
              disabled={isUpdating}
            >
              <Plus className="size-3" />
            </Button>
          </div>

          <Button
            type="button"
            onClick={handleRemove}
            title="Remover produto"
            className="h-fit border-none bg-transparent! p-0"
            disabled={isUpdating}
          >
            <Trash2 className="size-4 text-red-600 hover:text-red-500" />
          </Button>
        </div>
      </div>
    </div>
  );
}
