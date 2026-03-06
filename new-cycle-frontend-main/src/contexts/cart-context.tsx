"use client";

import * as React from "react";
import { toast } from "sonner";
import type { CartContextType, CartItem, CartProduct } from "@/types/cart";
import {
  getCartFromStorage,
  saveCartToStorage,
  clearCartStorage,
} from "@/lib/cart-storage";

// Constantes de limites do carrinho
const MAX_QUANTITY_PER_PRODUCT = 99;
const MAX_UNIQUE_PRODUCTS = 30;

const CartContext = React.createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: React.ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = React.useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = React.useState(false);
  const [isCartOpen, setIsCartOpen] = React.useState(false);
  const saveTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  // Carrega carrinho do localStorage após montagem (hidratação)
  React.useEffect(() => {
    const cart = getCartFromStorage();
    setItems(cart.items);
    setIsHydrated(true);
  }, []);

  // Salva no localStorage com debounce de 500ms
  React.useEffect(() => {
    if (!isHydrated) return;

    // Cancela timeout anterior se existir
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Cria novo timeout para salvar após 500ms
    saveTimeoutRef.current = setTimeout(() => {
      saveCartToStorage({ items, updatedAt: new Date().toISOString() });
    }, 500);

    // Cleanup: cancela timeout ao desmontar
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [items, isHydrated]);

  const addToCart = React.useCallback(
    (product: CartProduct, quantity: number = 1) => {
      setItems((currentItems) => {
        // Verifica se produto já está no carrinho
        const existingItemIndex = currentItems.findIndex(
          (item) => item.productId === product.id,
        );

        if (existingItemIndex > -1) {
          // Produto já existe, incrementa quantidade
          const currentQuantity = currentItems[existingItemIndex].quantity;
          const newQuantity = Math.min(
            currentQuantity + quantity,
            MAX_QUANTITY_PER_PRODUCT,
          );

          // Verifica se atingiu o limite
          if (newQuantity === currentQuantity) {
            toast.error(
              `Quantidade máxima de ${MAX_QUANTITY_PER_PRODUCT} unidades por produto atingida`,
            );
            return currentItems;
          }

          const updatedItems = [...currentItems];
          updatedItems[existingItemIndex] = {
            ...updatedItems[existingItemIndex],
            product, // Atualiza dados do produto
            quantity: newQuantity,
          };
          return updatedItems;
        } else {
          // Verifica limite de produtos únicos
          if (currentItems.length >= MAX_UNIQUE_PRODUCTS) {
            toast.error(
              `Máximo de ${MAX_UNIQUE_PRODUCTS} produtos diferentes no carrinho`,
            );
            return currentItems;
          }

          // Produto novo, adiciona ao carrinho
          const newItem: CartItem = {
            productId: product.id,
            product: {
              id: product.id,
              name: product.name,
              slug: product.slug,
              featuredImageUrl: product.featuredImageUrl,
            },
            quantity: Math.min(quantity, MAX_QUANTITY_PER_PRODUCT),
          };
          return [...currentItems, newItem];
        }
      });
    },
    [],
  );

  const removeFromCart = React.useCallback((productId: string) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.productId !== productId),
    );
  }, []);

  const updateQuantity = React.useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(productId);
        return;
      }

      // Valida quantidade máxima
      const validatedQuantity = Math.min(quantity, MAX_QUANTITY_PER_PRODUCT);

      if (validatedQuantity < quantity) {
        toast.error(
          `Quantidade máxima de ${MAX_QUANTITY_PER_PRODUCT} unidades por produto`,
        );
      }

      setItems((currentItems) =>
        currentItems.map((item) =>
          item.productId === productId
            ? { ...item, quantity: validatedQuantity }
            : item,
        ),
      );
    },
    [removeFromCart],
  );

  const clearCart = React.useCallback(() => {
    setItems([]);
    clearCartStorage();
  }, []);

  const openCart = React.useCallback(() => {
    setIsCartOpen(true);
  }, []);

  const closeCart = React.useCallback(() => {
    setIsCartOpen(false);
  }, []);

  const setCartOpen = React.useCallback((open: boolean) => {
    setIsCartOpen(open);
  }, []);

  const toggleCart = React.useCallback(() => {
    setIsCartOpen(!isCartOpen);
  }, []);

  const isInCart = React.useCallback(
    (productId: string) => {
      return items.some((item) => item.productId === productId);
    },
    [items],
  );

  const getItem = React.useCallback(
    (productId: string) => {
      return items.find((item) => item.productId === productId);
    },
    [items],
  );

  // Calcula quantidade total de unidades (não produtos únicos)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const value: CartContextType = React.useMemo(
    () => ({
      items,
      itemCount,
      isCartOpen,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      isInCart,
      getItem,
      openCart,
      closeCart,
      toggleCart,
      setCartOpen,
    }),
    [
      items,
      itemCount,
      isCartOpen,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      isInCart,
      getItem,
      openCart,
      closeCart,
      toggleCart,
      setCartOpen,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCartContext() {
  const context = React.useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCartContext must be used within a CartProvider");
  }
  return context;
}
