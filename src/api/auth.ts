import { api } from './client';
import type { User, Address } from '../types';

export const authApi = {
  getProfile: () =>
    api.get<User>('/users/me').then(r => r.data),

  updateProfile: (data: { full_name?: string; phone?: string; avatar_url?: string }) =>
    api.patch<User>('/users/me', data).then(r => r.data),

  getAddresses: () =>
    api.get<Address[]>('/users/me/addresses').then(r => r.data),

  addAddress: (data: Omit<Address, 'id'>) =>
    api.post<Address>('/users/me/addresses', data).then(r => r.data),

  deleteAddress: (id: string) =>
    api.delete(`/users/me/addresses/${id}`),
};
