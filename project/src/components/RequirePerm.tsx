import { ReactNode } from "react";
import { usePermissions } from "@/hooks/usePermissions";

export default function RequirePerm({ perm, children, fallback=null }: { perm: string; children: ReactNode; fallback?: ReactNode }) {
  const { has } = usePermissions();
  if (!has(perm)) return <>{fallback}</>;
  return <>{children}</>;
}
