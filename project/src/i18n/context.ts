// src/i18n/context.ts
import { createContext } from "react";

export type Dict = Record<string, string>;
export type Namespaces = Record<string, Dict>;

export type Ctx = {
  lang: "en" | "sw";
  setLang: (l: "en" | "sw") => void;
  t: (key: string, fallback?: string) => string;
};

export const I18nContext = createContext<Ctx | null>(null);
