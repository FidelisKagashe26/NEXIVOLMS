import { useMutation, useQuery } from '@tanstack/react-query'
import { fetchProfile, login } from './api'
import type { LoginForm } from './types'

export function useLogin() {
  return useMutation({
    mutationFn: (payload: LoginForm) => login(payload),
  })
}

export function useProfile() {
  return useQuery({ queryKey: ['me'], queryFn: fetchProfile })
}
