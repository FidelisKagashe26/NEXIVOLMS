import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import type { User, TokenPair } from '../types/auth'
import type { Permission } from '../types/permissions'
import { getProfile, login as doLogin, logout as doLogout } from '../lib/auth'
import { hasAll, hasAny } from '../lib/rbac'

interface AuthContextValue {
  user: User | null
  token: string | null
  loading: boolean
  login(email: string, password: string): Promise<TokenPair>
  logout(): void
  hasAll(perms: Permission[]): boolean
  hasAny(perms: Permission[]): boolean
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  loading: true,
  async login() { throw new Error('AuthProvider not ready') },
  logout() { /* noop */ },
  hasAll() { return false },
  hasAny() { return false },
})

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('app.access'))
  const [loading, setLoading] = useState<boolean>(true)

  const load = useCallback(async () => {
    try {
      const u = await getProfile()
      setUser(u)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const login = useCallback(async (email: string, password: string) => {
    const pair = await doLogin(email, password)
    setToken(pair.access)
    await load()
    return pair
  }, [load])

  const logout = useCallback(() => {
    doLogout()
    setUser(null)
    setToken(null)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user, token, loading, login, logout,
    hasAll: (perms) => hasAll(user, perms),
    hasAny: (perms) => hasAny(user, perms),
  }), [user, token, loading, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
