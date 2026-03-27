import { api } from './client';
import type {
  Category,
  PaginatedResponse,
  ProductDetail,
  ProductListItem,
  SearchFilters,
  SearchResponse,
  AutocompleteSuggestion,
  SearchResult,
} from '../types';

export const productsApi = {
  list: (params?: Record<string, any>) =>
    api.get<PaginatedResponse<ProductListItem>>('/products', { params }).then(r => r.data),

  getById: (id: string) =>
    api.get<ProductDetail>(`/products/${id}`).then(r => r.data),

  getBySlug: (slug: string) =>
    api.get<ProductDetail>(`/products/slug/${slug}`).then(r => r.data),

  categories: () =>
    api.get<Category[]>('/categories').then(r => r.data),

  search: (filters: SearchFilters) =>
    api.get<SearchResponse>('/products/search', { params: filters }).then(r => r.data),

  autocomplete: (q: string) =>
    api.get<{ prefix: string; suggestions: AutocompleteSuggestion[] }>(
      '/products/autocomplete', { params: { q } }
    ).then(r => r.data.suggestions),

  similar: (productId: string) =>
    api.get<SearchResult[]>(`/products/similar/${productId}`).then(r => r.data),

  trending: (limit = 10) =>
    api.get<SearchResult[]>('/products/trending', { params: { limit } }).then(r => r.data),
};
