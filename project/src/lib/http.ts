// src/lib/http.ts
import axios, { AxiosError, InternalAxiosRequestConfig, AxiosHeaders } from "axios";
import { getAccessToken, getRefreshToken, setTokens, clearTokens } from "./auth";

// Epuka `any` kwenye import.meta
type ViteEnv = { VITE_API_BASE_URL?: string };
const env: ViteEnv =
  (typeof import.meta !== "undefined" && "env" in import.meta
    ? (import.meta as unknown as { env: ViteEnv }).env
    : {}) || {};
const baseURL = env.VITE_API_BASE_URL ?? "";

export const http = axios.create({ baseURL, withCredentials: false });

// —— REQUEST: Ongeza Authorization ukipata access token
http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const access = getAccessToken();
  if (access) {
    (config.headers ??= new AxiosHeaders()).set("Authorization", `Bearer ${access}`);
  }
  return config;
});

// —— RESPONSE: refresh-once kwa 401 + queue ya concurrent requests
let isRefreshing = false;
let waiting: Array<(token: string | null) => void> = [];

function resolveQueue(token: string | null) {
  waiting.forEach((fn) => fn(token));
  waiting = [];
}

http.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const status = error.response?.status;
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    if (status === 401 && original && !original._retry) {
      original._retry = true;

      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        clearTokens();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // subiri refresh inayoendelea
        return new Promise((resolve, reject) => {
          waiting.push((token) => {
            if (!token) return reject(error);
            const headers = (original.headers ?? new AxiosHeaders()) as AxiosHeaders;
            headers.set("Authorization", `Bearer ${token}`);
            original.headers = headers;
            resolve(http(original));
          });
        });
      }

      try {
        isRefreshing = true;
        const { data } = await axios.post<{ access: string; refresh?: string }>(
          `${baseURL}/api/v1/auth/refresh`,
          { refresh: refreshToken }
        );
        const newAccess = data.access;
        const newRefresh = data.refresh ?? refreshToken;
        setTokens({ access: newAccess, refresh: newRefresh });

        resolveQueue(newAccess);

        const headers = (original.headers ?? new AxiosHeaders()) as AxiosHeaders;
        headers.set("Authorization", `Bearer ${newAccess}`);
        original.headers = headers;
        return http(original);
      } catch (e) {
        clearTokens();
        resolveQueue(null);
        return Promise.reject(e);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
