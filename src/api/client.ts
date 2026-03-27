/**
 * Axios HTTP client with JWT interceptor, token refresh, and error normalization.
 */

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Token storage ────────────────────────────────────────────────
const TOKEN_KEY = 'gs_access_token';
const REFRESH_KEY = 'gs_refresh_token';

export async function setTokens(access: string, refresh?: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, access);
  if (refresh) await SecureStore.setItemAsync(REFRESH_KEY, refresh);
}

export async function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearTokens() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_KEY);
}

// ── Request interceptor — attach JWT ─────────────────────────────
api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response interceptor — normalize errors ──────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string; error_code?: string }>) => {
    if (error.response?.status === 401) {
      // Token expired — clear and let auth store handle redirect
      await clearTokens();
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong';

    return Promise.reject({
      status: error.response?.status || 0,
      message,
      code: error.response?.data?.error_code || 'NETWORK_ERROR',
    });
  }
);

// ── Typed error ──────────────────────────────────────────────────
export interface ApiError {
  status: number;
  message: string;
  code: string;
}
