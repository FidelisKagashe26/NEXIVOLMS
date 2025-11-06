import type { Role } from "@/lib/types";

export default function RoleBadge({ role }: { role: Role }) {
  const isTemplate = role.tenant === null;
  const cls = isTemplate ? "bg-gray-100 text-gray-700" : "bg-emerald-100 text-emerald-700";
  const label = isTemplate ? "Template" : "Tenant";
  return <span className={`px-2 py-0.5 rounded text-xs ${cls}`}>{label}</span>;
}
