import axios, { AxiosError, AxiosInstance } from 'axios'
import { API_BASE_URL, LS_ACCESS, LS_REFRESH, REFRESH_URL } from './constants'

let refreshing = false
let refreshPromise: Promise<string | null> | null = null

async function refreshToken(): Promise<string | null> {
  if (refreshing && refreshPromise) return refreshPromise
  refreshing = true
  refreshPromise = (async () => {
    const refresh = localStorage.getItem(LS_REFRESH)
    if (!refresh) return null
    try {
      const res = await axios.post<{ access: string }>(`${API_BASE_URL}${REFRESH_URL.startsWith('/') ? REFRESH_URL.slice(1) : REFRESH_URL}`, { refresh })
      const access = res.data.access
      localStorage.setItem(LS_ACCESS, access)
      return access
    } catch {
      localStorage.removeItem(LS_ACCESS)
      localStorage.removeItem(LS_REFRESH)
      return null
    } finally {
      refreshing = false
    }
  })()
  return refreshPromise
}

export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL.replace(/\/+$/, '') + '/',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(LS_ACCESS)
  if (token) {
    config.headers = config.headers ?? {}
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      const newAccess = await refreshToken()
      if (newAccess && error.config) {
        error.config.headers = error.config.headers ?? {}
        error.config.headers['Authorization'] = `Bearer ${newAccess}`
        return api.request(error.config)
      }
    }
    return Promise.reject(error)
  }
)
