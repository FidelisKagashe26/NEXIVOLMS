// src/features/auth/pages/Logout.tsx
import React, { useEffect } from "react";
import { logout } from "../../../lib/auth";
import { useNavigate } from "react-router-dom";

export default function Logout() {
  const nav = useNavigate();
  useEffect(() => {
    logout();
    nav("/auth/login", { replace: true });
  }, [nav]);
  return <div className="p-6">Signing out…</div>;
}
