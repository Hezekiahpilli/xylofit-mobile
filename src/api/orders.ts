import { api } from './client';
import type { Order, PaginatedResponse } from '../types';

export const ordersApi = {
  checkout: (data: { shipping_address_id: string; stripe_payment_method_id: string; notes?: string }) =>
    api.post<Order>('/orders/checkout', data).then(r => r.data),

  list: (page = 1, per_page = 10) =>
    api.get<PaginatedResponse<Order>>('/orders', { params: { page, per_page } }).then(r => r.data),

  getById: (id: string) =>
    api.get<Order>(`/orders/${id}`).then(r => r.data),

  cancel: (id: string) =>
    api.patch<Order>(`/orders/${id}/cancel`).then(r => r.data),
};
