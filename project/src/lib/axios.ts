// src/lib/axios.ts
import { http } from "./http";

// Hii ni optional kama sehemu zingine zinahitaji constant ya base URL
type ViteEnv = { VITE_API_BASE_URL?: string };
const env: ViteEnv =
  (typeof import.meta !== "undefined" && "env" in import.meta
    ? (import.meta as unknown as { env: ViteEnv }).env
    : {}) || {};
export const API_BASE_URL = env.VITE_API_BASE_URL ?? "";

export default http;
