// src/features/auth/hooks.ts
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { setTokens, clearTokens, isLoggedIn } from "../../lib/auth";
import { login, me } from "./api";

export type User =
  | {
      id: string;
      email: string;
      first_name?: string;
      last_name?: string;
      tenant?: string | null;       // useful kwa UI
      is_superuser?: boolean;       // guard ya “assign tenant”
      effective_permissions?: string[];
    }
  | null;

type AuthCtx = {
  user: User;
  setUser: (u: User) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
};

export const AuthContext = createContext<AuthCtx | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("AuthContext missing");
  return ctx;
}

// ---- helpers: hakikisha token pair ni sahihi (hakuna `any`) ----
type TokenPair = { access: string; refresh: string };
type UnknownTokenPair = { access: unknown; refresh: unknown };

function isTokenPair(x: unknown): x is TokenPair {
  if (typeof x !== "object" || x === null) return false;
  const obj = x as UnknownTokenPair;
  return typeof obj.access === "string" && typeof obj.refresh === "string";
}

export function useAuthProviderValue() {
  const [user, setUser] = useState<User>(null);

  useEffect(() => {
    if (!isLoggedIn()) return;
    (async () => {
      try {
        setUser(await me());
      } catch {
        clearTokens();
        setUser(null);
      }
    })();
  }, []);

  async function signIn(email: string, password: string) {
    const tokens = await login({ email, password });

    if (!isTokenPair(tokens)) {
      throw new Error("Invalid token response from server (access/refresh missing).");
    }

    setTokens({ access: tokens.access, refresh: tokens.refresh });

    try {
      setUser(await me());
    } catch {
      setUser({ id: "me", email });
    }
  }

  function signOut() {
    clearTokens();
    setUser(null);
  }

  return useMemo(() => ({ user, setUser, signIn, signOut }), [user]);
}
