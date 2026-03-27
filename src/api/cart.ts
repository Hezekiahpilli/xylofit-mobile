import { api } from './client';
import type { Cart } from '../types';

export const cartApi = {
  get: () =>
    api.get<Cart>('/cart').then(r => r.data),

  addItem: (variant_id: string, quantity: number) =>
    api.post<Cart>('/cart/items', { variant_id, quantity }).then(r => r.data),

  updateItem: (itemId: string, quantity: number) =>
    api.patch<Cart>(`/cart/items/${itemId}`, { quantity }).then(r => r.data),

  removeItem: (itemId: string) =>
    api.delete<Cart>(`/cart/items/${itemId}`).then(r => r.data),

  clear: () =>
    api.delete('/cart'),
};
