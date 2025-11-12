import React from "react";
import { Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../../lib/axios";

type Me = { id: string; is_superuser?: boolean };

type Props = { children: React.ReactNode; fallbackPath?: string };

export default function RequireSuperuser({ children, fallbackPath = "/" }: Props) {
  const meQ = useQuery<Me>({
    queryKey: ["me"],
    queryFn: async () => (await api.get<Me>("/api/v1/auth/me")).data,
    staleTime: 60_000,
  });

  if (meQ.isLoading) {
    return <div className="text-sm text-gray-500 px-3 py-2">Loading…</div>;
  }
  if (!meQ.data?.is_superuser) {
    return <Navigate to={fallbackPath} replace />;
  }
  return <>{children}</>;
}
