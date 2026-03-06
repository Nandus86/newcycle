export interface CartProduct {
  id: string;
  name: string;
  slug: string;
  featuredImageUrl?: string | null;
}

export interface CartItem {
  productId: string;
  product: CartProduct;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  updatedAt: string;
}

export interface CartContextType {
  items: CartItem[];
  itemCount: number;
  isCartOpen: boolean;
  addToCart: (product: CartProduct, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  getItem: (productId: string) => CartItem | undefined;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  setCartOpen: (open: boolean) => void;
}
