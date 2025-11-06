import React from 'react';
import { AuthContext, useAuthProviderValue } from '../features/auth/hooks';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const value = useAuthProviderValue();
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
