// src/components/guard/HasPermission.tsx
import React from "react";
import { usePermissions } from "../../providers/PermissionsProvider";

type Props =
  | { perm: string; children: React.ReactNode }
  | { anyOf: string[]; children: React.ReactNode }
  | { allOf: string[]; children: React.ReactNode };

// NOTE: Tunategemea codenames HALISI kutoka Django, mfano:
// tenants.branch.add_branch
// tenants.branch.change_branch
// tenants.branch.delete_branch
// tenants.branch.view_branch
// n.k.  (zote zita-lowercase upande wa provider)

function allowed(userPermsRaw: string[], props: Props): boolean {
  const user = new Set(userPermsRaw.map((p) => p.toLowerCase()));
  if (user.has("*")) return true;

  const needOne = (p: string) => user.has(p.toLowerCase());

  if ("perm" in props) return needOne(props.perm);
  if ("anyOf" in props) return props.anyOf.some(needOne);
  if ("allOf" in props) return props.allOf.every(needOne);
  return false;
}

export default function HasPermission(props: Props) {
  const { permissions, loaded } = usePermissions();

  // Epuka flash: ficha mpaka tumeshapata perms
  if (!loaded) return null;

  if (!allowed(permissions ?? [], props)) return null;
  return <>{props.children}</>;
}
