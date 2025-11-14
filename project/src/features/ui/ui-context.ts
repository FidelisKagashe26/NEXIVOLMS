// src/features/ui/ui-context.ts
import React from "react";
import type { UIContextType } from "./ui-types";

export const UIContext = React.createContext<UIContextType | null>(null);

export function useUI(): UIContextType {
  const ctx = React.useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside <UIProvider />");
  return ctx;
}
