import { z } from "zod";
import type { Cart } from "@/types/cart";

const CART_STORAGE_KEY = "new-cycle-cart";
const CART_EXPIRATION_DAYS = 30;

// Schema Zod para validação do carrinho
const CartItemSchema = z.object({
  productId: z.string().uuid(),
  product: z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
    featuredImageUrl: z.string().nullable().optional(),
  }),
  quantity: z.number().int().positive(),
});

const CartSchema = z.object({
  items: z.array(CartItemSchema),
  updatedAt: z.string().datetime(),
});

/**
 * Recupera o carrinho do localStorage com validação Zod e verificação de expiração
 */
export function getCartFromStorage(): Cart {
  if (typeof window === "undefined") {
    return { items: [], updatedAt: new Date().toISOString() };
  }

  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) {
      return { items: [], updatedAt: new Date().toISOString() };
    }

    const parsed = JSON.parse(stored);

    // Valida estrutura com Zod
    const validated = CartSchema.parse(parsed);

    // Verifica expiração (30 dias)
    const updatedDate = new Date(validated.updatedAt);
    const daysSinceUpdate =
      (Date.now() - updatedDate.getTime()) / (1000 * 60 * 60 * 24);

    if (daysSinceUpdate > CART_EXPIRATION_DAYS) {
      console.log(
        `Carrinho expirado (${Math.floor(daysSinceUpdate)} dias), limpando`,
      );
      clearCartStorage();
      return { items: [], updatedAt: new Date().toISOString() };
    }

    return validated;
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error("Carrinho inválido, limpando:", error.message);
    } else {
      console.error("Erro ao ler carrinho do localStorage:", error);
    }

    // Limpa dados corrompidos
    clearCartStorage();
    return { items: [], updatedAt: new Date().toISOString() };
  }
}

/**
 * Salva o carrinho no localStorage com tratamento de QuotaExceededError
 * @returns boolean indicando se salvamento foi bem-sucedido
 */
export function saveCartToStorage(cart: Cart): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const cartWithTimestamp: Cart = {
    ...cart,
    updatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartWithTimestamp));
    return true;
  } catch (error) {
    // Tratamento específico para quota exceeded
    if (error instanceof DOMException && error.name === "QuotaExceededError") {
      console.error("localStorage cheio! Tentando limpar dados antigos...");

      // Tenta limpar outros dados do localStorage (mantém apenas o carrinho)
      const keysToRemove = Object.keys(localStorage).filter(
        (key) => key !== CART_STORAGE_KEY,
      );

      if (keysToRemove.length > 0) {
        keysToRemove.forEach((key) => localStorage.removeItem(key));

        // Tenta salvar novamente após limpeza
        try {
          localStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cartWithTimestamp),
          );
          console.log("Carrinho salvo após limpeza de dados antigos");
          return true;
        } catch {
          console.error(
            "localStorage ainda está cheio mesmo após limpeza. Carrinho não pode ser salvo.",
          );
          return false;
        }
      } else {
        console.error("localStorage cheio e nenhum dado pode ser removido");
        return false;
      }
    }

    console.error("Erro ao salvar carrinho no localStorage:", error);
    return false;
  }
}

/**
 * Remove o carrinho do localStorage
 */
export function clearCartStorage(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.removeItem(CART_STORAGE_KEY);
  } catch (error) {
    console.error("Erro ao limpar carrinho do localStorage:", error);
  }
}
