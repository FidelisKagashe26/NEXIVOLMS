import { login as authLogin, getProfile } from '../../lib/auth'
import type { LoginForm } from './types'
import type { TokenPair } from '../../types/auth'

export async function login(payload: LoginForm): Promise<TokenPair> {
  return authLogin(payload.email, payload.password)
}

export const fetchProfile = getProfile
