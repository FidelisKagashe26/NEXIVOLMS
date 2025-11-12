// src/i18n/useI18n.ts
import { useContext } from "react";
import { I18nContext, Namespaces, Dict } from "./context";
import { REGISTRY } from "./registry";

export function useI18n(ns?: keyof Namespaces) {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("I18nProvider missing. Wrap your app in <I18nProvider>.");

  const tn = (namespace: keyof Namespaces) => (key: string, fallback?: string) => {
    const dict = (REGISTRY[ctx.lang][namespace as string] || {}) as Dict;
    return dict[key] ?? fallback ?? key;
  };

  return {
    lang: ctx.lang,
    setLang: ctx.setLang,
    t: ns ? tn(ns) : ctx.t,
  };
}
