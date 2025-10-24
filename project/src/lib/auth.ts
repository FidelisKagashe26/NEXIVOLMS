import { api } from './axios'
import { TOKEN_URL, PROFILE_URL, LS_ACCESS, LS_REFRESH, API_BASE_URL } from './constants'
import type { TokenPair, User } from '../types/auth'

function join(base: string, path: string): string {
  const b = base.replace(/\/+$/, '')
  const p = path.startsWith('/') ? path.slice(1) : path
  return `${b}/${p}`
}

export async function login(email: string, password: string): Promise<TokenPair> {
  const url = join(API_BASE_URL, TOKEN_URL)
  const { data } = await api.post<TokenPair>(url, { email, password })
  localStorage.setItem(LS_ACCESS, data.access)
  localStorage.setItem(LS_REFRESH, data.refresh)
  return data
}

export function logout(): void {
  localStorage.removeItem(LS_ACCESS)
  localStorage.removeItem(LS_REFRESH)
}

export async function getProfile(): Promise<User> {
  const { data } = await api.get<User>(join(API_BASE_URL, PROFILE_URL))
  return data
}
