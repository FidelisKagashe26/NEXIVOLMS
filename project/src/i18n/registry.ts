// src/i18n/registry.ts
import type { Namespaces, Dict } from "./context";
import enCommon from "../features/common/i18n/en";
import swCommon from "../features/common/i18n/sw";

export const REGISTRY: Record<"en" | "sw", Namespaces> = {
  en: { common: enCommon },
  sw: { common: swCommon },
};

export function registerNamespace(lang: "en" | "sw", name: string, dict: Dict) {
  REGISTRY[lang][name] = dict;
}
