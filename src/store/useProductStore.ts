import { create } from 'zustand';
import { productsApi } from '../api/products';
import type { Category, ProductListItem, SearchFilters, SearchResponse, AutocompleteSuggestion } from '../types';

interface ProductState {
  // Catalog
  products: ProductListItem[];
  totalProducts: number;
  categories: Category[];
  isLoading: boolean;
  error: string | null;

  // Search
  searchResults: SearchResponse | null;
  autocompleteSuggestions: AutocompleteSuggestion[];
  activeFilters: SearchFilters;
  isSearching: boolean;

  // Actions
  fetchProducts: (params?: Record<string, any>) => Promise<void>;
  fetchCategories: () => Promise<void>;
  search: (filters: SearchFilters) => Promise<void>;
  autocomplete: (query: string) => Promise<void>;
  setFilters: (filters: Partial<SearchFilters>) => void;
  clearSearch: () => void;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  totalProducts: 0,
  categories: [],
  isLoading: false,
  error: null,
  searchResults: null,
  autocompleteSuggestions: [],
  activeFilters: {},
  isSearching: false,

  fetchProducts: async (params) => {
    try {
      set({ isLoading: true, error: null });
      const data = await productsApi.list(params);
      set({ products: data.items, totalProducts: data.total, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  fetchCategories: async () => {
    try {
      const categories = await productsApi.categories();
      set({ categories });
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  search: async (filters) => {
    try {
      set({ isSearching: true, error: null, activeFilters: filters });
      const results = await productsApi.search(filters);
      set({ searchResults: results, isSearching: false });
    } catch (err: any) {
      set({ error: err.message, isSearching: false });
    }
  },

  autocomplete: async (query) => {
    if (query.length < 1) {
      set({ autocompleteSuggestions: [] });
      return;
    }
    try {
      const suggestions = await productsApi.autocomplete(query);
      set({ autocompleteSuggestions: suggestions });
    } catch {
      set({ autocompleteSuggestions: [] });
    }
  },

  setFilters: (filters) => {
    const current = get().activeFilters;
    const updated = { ...current, ...filters };
    set({ activeFilters: updated });
    get().search(updated);
  },

  clearSearch: () => {
    set({ searchResults: null, autocompleteSuggestions: [], activeFilters: {} });
  },
}));
