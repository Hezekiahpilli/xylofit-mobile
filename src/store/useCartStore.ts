import { create } from 'zustand';
import { cartApi } from '../api/cart';
import type { Cart, CartItem } from '../types';

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchCart: () => Promise<void>;
  addItem: (variantId: string, quantity: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;

  // Computed
  itemCount: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  cart: null,
  isLoading: false,
  error: null,

  fetchCart: async () => {
    try {
      set({ isLoading: true, error: null });
      const cart = await cartApi.get();
      set({ cart, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  addItem: async (variantId, quantity) => {
    try {
      set({ isLoading: true, error: null });
      const cart = await cartApi.addItem(variantId, quantity);
      set({ cart, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  updateQuantity: async (itemId, quantity) => {
    // Optimistic update
    const prevCart = get().cart;
    if (prevCart) {
      const optimistic = {
        ...prevCart,
        items: prevCart.items.map(item =>
          item.id === itemId
            ? { ...item, quantity, line_total: item.price * quantity }
            : item
        ),
      };
      set({ cart: optimistic });
    }

    try {
      const cart = await cartApi.updateItem(itemId, quantity);
      set({ cart });
    } catch (err: any) {
      // Rollback on error
      set({ cart: prevCart, error: err.message });
      throw err;
    }
  },

  removeItem: async (itemId) => {
    const prevCart = get().cart;

    // Optimistic removal
    if (prevCart) {
      const optimistic = {
        ...prevCart,
        items: prevCart.items.filter(item => item.id !== itemId),
      };
      set({ cart: optimistic });
    }

    try {
      const cart = await cartApi.removeItem(itemId);
      set({ cart });
    } catch (err: any) {
      set({ cart: prevCart, error: err.message });
      throw err;
    }
  },

  clearCart: async () => {
    try {
      await cartApi.clear();
      set({
        cart: { items: [], item_count: 0, subtotal: 0, estimated_tax: 0, estimated_total: 0 },
      });
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  itemCount: () => get().cart?.item_count || 0,
  subtotal: () => get().cart?.subtotal || 0,
}));
