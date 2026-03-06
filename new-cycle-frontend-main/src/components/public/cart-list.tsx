"use client";

import { CircleSlash } from "lucide-react";
import { CartItem } from "./cart-item";
import { Typography } from "@/components/ui/typography";
import { useCart } from "@/hooks/use-cart";

export function CartList() {
  const { items, itemCount } = useCart();

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <CircleSlash className="mb-4 size-10 text-red-600" />
        <Typography variant="h4" className="text-lg! text-zinc-700">
          Seu carrinho está vazio
        </Typography>
        <Typography variant="p" className="text-center text-sm!">
          Adicione produtos ao carrinho para solicitar uma cotação
        </Typography>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Typography variant="h4" className="text-lg! font-semibold">
          Produtos
        </Typography>
        <Typography variant="span" className="text-sm!">
          {itemCount} {itemCount === 1 ? "item" : "itens"}
        </Typography>
      </div>

      {/* Lista de produtos */}
      <div className="flex max-h-[300px] flex-col gap-3 overflow-y-auto pr-2">
        {items.map((item) => (
          <CartItem key={item.productId} item={item} />
        ))}
      </div>
    </div>
  );
}
