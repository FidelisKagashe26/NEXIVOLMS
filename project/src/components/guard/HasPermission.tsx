// src/components/guard/HasPermission.tsx
import React from "react";
import { usePermissions } from "../../providers/PermissionsProvider";

type Props =
  | { perm: string; children: React.ReactNode }
  | { anyOf: string[]; children: React.ReactNode }
  | { allOf: string[]; children: React.ReactNode };

const toSnake = (s: string) =>
  s.trim().toLowerCase().replace(/[^\w]+/g, "_").replace(/^_+|_+$/g, "");

/** Human → aliases (e.g. "Tenants | branch | Can add branch" → tenants.branch.add_branch, tenants.add_branch, add_branch, ...) */
function humanToAliases(human: string): string[] {
  const aliases = new Set<string>();
  const raw = human.trim();
  const low = raw.toLowerCase();
  aliases.add(raw); aliases.add(low);

  const parts = raw.split("|").map((p) => p.trim());
  if (parts.length >= 3) {
    const app = toSnake(parts[0]);
    const model = toSnake(parts[1]);
    const canPart = parts.slice(2).join(" | ").trim();
    const m = canPart.match(/can\s+(.+)$/i);
    if (m) {
      const actionWords = m[1];
      const actionSnake = toSnake(actionWords); // add_branch / view_arrears / approve_loan

      aliases.add(`${app}.${model}.${actionSnake}`); // tenants.branch.add_branch
      aliases.add(`${app}.${actionSnake}`);          // tenants.add_branch
      aliases.add(actionSnake);                      // add_branch

      const maybeActionModel = `${actionSnake}_${model}`;
      aliases.add(maybeActionModel);                 // add_branch_branch (redundant but safe)
      aliases.add(`${app}.${maybeActionModel}`);     // tenants.add_branch_branch
    }
  }
  return Array.from(aliases);
}

/** Code → aliases (accepts app.model.action | app.action | action[_model]) */
function codeToAliases(code: string): string[] {
  const aliases = new Set<string>();
  const raw = code.trim();
  const low = raw.toLowerCase();
  aliases.add(raw); aliases.add(low);

  const segs = low.split(".");
  if (segs.length === 3) {
    const [app, model, action] = segs;
    aliases.add(`${app}.${action}`);
    aliases.add(`${action}`);
    const maybeActionModel = `${action}_${model}`;
    aliases.add(maybeActionModel);
    aliases.add(`${app}.${maybeActionModel}`);
    const human =
      `${app.replace(/_/g, " ")} | ${model.replace(/_/g, " ")} | Can ${action.replace(/_/g, " ")}`;
    aliases.add(human); aliases.add(human.toLowerCase());
  } else if (segs.length === 2) {
    const [app, action] = segs;
    aliases.add(action);
    const am = action.match(/^(.+)_([\w]+)$/);
    if (am) {
      const actionOnly = am[1];
      const model = am[2];
      aliases.add(`${app}.${model}.${action}`);
      aliases.add(`${app}.${actionOnly}_${model}`);
      const human =
        `${app.replace(/_/g, " ")} | ${model.replace(/_/g, " ")} | Can ${actionOnly.replace(/_/g, " ")}`;
      aliases.add(human); aliases.add(human.toLowerCase());
    }
  } else {
    const act = segs[0];
    aliases.add(act);
    const am = act.match(/^(.+)_([\w]+)$/);
    if (am) {
      const actionOnly = am[1];
      const model = am[2];
      const human = `| ${model.replace(/_/g, " ")} | Can ${actionOnly.replace(/_/g, " ")}`;
      aliases.add(human); aliases.add(human.toLowerCase());
    }
  }
  return Array.from(aliases);
}

function expandRequired(required: string): string[] {
  return required.includes("|") ? humanToAliases(required) : codeToAliases(required);
}
function expandUserPerm(p: string): string[] {
  return p.includes("|") ? humanToAliases(p) : codeToAliases(p);
}

function allowed(userPermsRaw: string[], props: Props): boolean {
  // Wildcard
  if (userPermsRaw.map((x) => x.toLowerCase()).includes("*")) return true;

  // Build bag from user perms
  const bag = new Set<string>();
  for (const up of userPermsRaw) {
    for (const a of expandUserPerm(up)) {
      bag.add(a); bag.add(a.toLowerCase());
    }
    bag.add(up); bag.add(up.toLowerCase());
  }

  const checkOne = (need: string) => {
    const cands = expandRequired(need);
    return cands.some((c) => bag.has(c) || bag.has(c.toLowerCase()));
  };

  if ("perm" in props) return checkOne(props.perm);
  if ("anyOf" in props) return props.anyOf.some(checkOne);
  if ("allOf" in props) return props.allOf.every(checkOne);
  return false;
}

export default function HasPermission(props: Props) {
  const { permissions, loaded } = usePermissions();
  if (!loaded) return null;
  if (!allowed(permissions ?? [], props)) return null;
  return <>{props.children}</>;
}
