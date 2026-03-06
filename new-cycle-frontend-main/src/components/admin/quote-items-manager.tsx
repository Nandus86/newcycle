"use client";

import * as React from "react";
import { Minus, Plus, Trash2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { listProductsAction } from "@/app/actions/products";
import type { Product } from "@/types/product";
import { cn } from "@/lib/utils";

export interface QuoteItemFormValue {
  productId: string;
  quantity: number;
}

interface QuoteItemsManagerProps
  extends Omit<React.ComponentProps<"div">, "onChange"> {
  items: QuoteItemFormValue[];
  onChange: (items: QuoteItemFormValue[]) => void;
  disabled?: boolean;
}

export function QuoteItemsManager({
  items,
  onChange,
  disabled = false,
  className,
  ...props
}: QuoteItemsManagerProps) {
  // Search products function for SearchableSelect
  const handleProductSearch = React.useCallback(
    (currentIndex: number) =>
      async (query: string): Promise<Product[]> => {
        try {
          const response = await listProductsAction({
            name: query,
            take: 15,
            status: "PUBLISHED",
          });

          if (response.success && response.data) {
            // Filter out products already selected in other items
            const usedProductIds = new Set(
              items
                .map((item, idx) =>
                  idx !== currentIndex ? item.productId : null,
                )
                .filter(Boolean),
            );

            return response.data.products.filter(
              (product) => !usedProductIds.has(product.id),
            );
          }

          return [];
        } catch (error) {
          console.error("Error searching products:", error);
          return [];
        }
      },
    [items],
  );

  const handleAddItem = () => {
    onChange([...items, { productId: "", quantity: 1 }]);
  };

  const handleRemoveItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleProductChange = (index: number, productId: string) => {
    const updated = items.map((item, i) => {
      if (i === index) {
        return { ...item, productId };
      }
      return item;
    });
    onChange(updated);
  };

  const handleQuantityChange = (index: number, quantity: number) => {
    if (quantity <= 0) return;

    const updated = items.map((item, i) => {
      if (i === index) {
        return { ...item, quantity };
      }
      return item;
    });
    onChange(updated);
  };

  const isInvalid = props["aria-invalid"] === "true";

  return (
    <div className={cn("space-y-4", className)} {...props}>
      {items.length > 0 ? (
        <div
          className={cn(
            "border-input bg-accent/5 rounded-lg border p-3 transition-colors sm:p-4",
            isInvalid &&
              "ring-destructive/20 dark:ring-destructive/40 border-destructive ring-[3px]",
          )}
        >
          {/* Header - Desktop only */}
          <div className="mb-3 hidden gap-2 sm:flex">
            <div className="flex-1">
              <Label className="text-xs font-medium">Produto</Label>
            </div>
            <div className="w-32 lg:w-40">
              <Label className="text-xs font-medium">Quantidade</Label>
            </div>
            {!disabled && <div className="w-10" />}
          </div>

          {/* Lista de itens */}
          <div className="space-y-3">
            {items.map((item, index) => (
              <div
                key={index}
                className="bg-background flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:gap-2 sm:border-0 sm:bg-transparent sm:p-0"
              >
                {/* Produto */}
                <div className="flex-1">
                  <Label className="mb-1.5 block text-xs font-medium sm:hidden">
                    Produto
                  </Label>
                  <SearchableSelect<Product>
                    value={item.productId}
                    onChange={(value) => handleProductChange(index, value)}
                    onSearch={handleProductSearch(index)}
                    getOptionValue={(product) => product.id}
                    getOptionLabel={(product) => product.name}
                    placeholder="Selecione um produto"
                    searchPlaceholder="Buscar produto..."
                    emptyMessage="Nenhum produto encontrado"
                    disabled={disabled}
                  />
                </div>

                {/* Quantidade e Remover */}
                <div className="flex items-center gap-2">
                  <Label className="text-xs font-medium sm:hidden">Qtd:</Label>

                  <div className="flex items-center gap-1.5">
                    {!disabled ? (
                      <div className="border-input bg-background flex h-10 w-32 items-center rounded-md border sm:w-32 lg:w-40">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="hover:bg-accent h-10 w-10 shrink-0 rounded-l-md rounded-r-none"
                          onClick={() =>
                            handleQuantityChange(index, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </Button>
                        <div className="relative flex-1 px-2">
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) =>
                              handleQuantityChange(
                                index,
                                Math.max(1, parseInt(e.target.value) || 1),
                              )
                            }
                            className="h-full w-full border-0 bg-transparent text-center text-sm font-medium outline-none [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                            min={1}
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="hover:bg-accent h-10 w-10 shrink-0 rounded-l-none rounded-r-md"
                          onClick={() =>
                            handleQuantityChange(index, item.quantity + 1)
                          }
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ) : (
                      <div className="border-input flex h-10 w-32 items-center justify-center rounded-md border px-6 lg:w-40">
                        <span className="text-sm font-medium">
                          {item.quantity}
                        </span>
                      </div>
                    )}

                    {!disabled && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => handleRemoveItem(index)}
                        title="Remover produto"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Botão adicionar */}
          {!disabled && (
            <button
              type="button"
              onClick={handleAddItem}
              className="hover:bg-accent/50 border-input mt-4 flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed py-3 text-sm font-medium uppercase transition-colors"
            >
              <Plus className="h-4 w-4" />
              Adicionar produto
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={handleAddItem}
          disabled={disabled}
          className={cn(
            "bg-muted/30 hover:bg-muted/50 flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed py-12 transition-colors disabled:cursor-not-allowed disabled:opacity-50",
            isInvalid &&
              "ring-destructive/20 dark:ring-destructive/40 border-destructive ring-[3px]",
          )}
        >
          <Package className="text-muted-foreground mb-3 h-12 w-12" />
          <p className="text-muted-foreground mb-1 text-sm font-medium">
            Nenhum produto adicionado
          </p>
          {!disabled && (
            <div className="mt-3 flex items-center gap-2 text-sm font-medium">
              <Plus className="h-4 w-4" />
              Adicionar primeiro produto
            </div>
          )}
        </button>
      )}
    </div>
  );
}
