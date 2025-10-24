export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
export const TOKEN_URL = import.meta.env.VITE_TOKEN_URL ?? '/api/v1/auth/token'
export const REFRESH_URL = import.meta.env.VITE_TOKEN_REFRESH_URL ?? '/api/v1/auth/refresh'
export const PROFILE_URL = import.meta.env.VITE_PROFILE_URL ?? '/api/v1/auth/me'

export const LS_ACCESS = 'app.access'
export const LS_REFRESH = 'app.refresh'
export const LS_TENANT = 'app.tenant'
