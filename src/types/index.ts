// ── Pagination ───────────────────────────────────────────
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// ── User ─────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Address {
  id: string;
  label: string | null;
  line_1: string;
  line_2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string;
  is_default: boolean;
}

// ── Product ──────────────────────────────────────────────
export interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  image_url: string | null;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  size: string | null;
  color: string | null;
  color_hex: string | null;
  stock_qty: number;
  sku_variant: string;
  in_stock: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
}

export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_price: number | null;
  brand: string;
  primary_image_url: string | null;
  avg_rating: number | null;
  review_count: number;
  is_on_sale: boolean;
  total_stock: number;
  category: Category | null;
}

export interface ProductDetail extends ProductListItem {
  sku: string;
  description: string | null;
  is_active: boolean;
  variants: ProductVariant[];
  images: ProductImage[];
  created_at: string;
  updated_at: string;
}

// ── Cart ─────────────────────────────────────────────────
export interface CartItem {
  id: string;
  variant_id: string;
  product_name: string;
  product_slug: string;
  size: string | null;
  color: string | null;
  image_url: string | null;
  price: number;
  quantity: number;
  line_total: number;
  in_stock: boolean;
  stock_qty: number;
}

export interface Cart {
  items: CartItem[];
  item_count: number;
  subtotal: number;
  estimated_tax: number;
  estimated_total: number;
}

// ── Order ────────────────────────────────────────────────
export type OrderStatus = 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';

export interface OrderItem {
  id: string;
  product_name: string;
  product_sku: string;
  size: string | null;
  color: string | null;
  image_url: string | null;
  price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_number: string;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  shipping_fee: number;
  discount: number;
  total: number;
  shipping_address: Record<string, string> | null;
  tracking_number: string | null;
  tracking_url: string | null;
  item_count: number;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

// ── Search ───────────────────────────────────────────────
export interface SearchResult {
  id: string;
  name: string;
  slug: string;
  description: string;
  brand: string;
  category_name: string | null;
  category_slug: string | null;
  price: number;
  compare_price: number | null;
  avg_rating: number;
  review_count: number;
  total_stock: number;
  is_on_sale: boolean;
  in_stock: boolean;
  sizes: string[];
  colors: string[];
  primary_image_url: string | null;
  score: number;
  highlights: Record<string, string[]>;
}

export interface SearchFilters {
  q?: string;
  category_slug?: string;
  min_price?: number;
  max_price?: number;
  sizes?: string[];
  colors?: string[];
  in_stock?: boolean;
  on_sale?: boolean;
  sort_by?: string;
  page?: number;
  per_page?: number;
}

export interface FacetBucket {
  key: string;
  doc_count: number;
}

export interface SearchAggregations {
  categories: FacetBucket[];
  brands: FacetBucket[];
  sizes: FacetBucket[];
  colors: FacetBucket[];
  price_min: number;
  price_max: number;
}

export interface SearchResponse {
  query: string;
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
  results: SearchResult[];
  aggregations: SearchAggregations;
  took_ms: number;
}

export interface AutocompleteSuggestion {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  price: number | null;
}
