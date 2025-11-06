import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { isLoggedIn } from "../../lib/auth";

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  if (!isLoggedIn()) {
    const next = encodeURIComponent(loc.pathname + loc.search);
    return <Navigate to={`/auth/login?next=${next}`} replace />;
  }
  return <>{children}</>;
}
