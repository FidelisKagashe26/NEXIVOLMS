// src/i18n/I18nProvider.tsx
import React from "react";
import { I18nContext } from "./context";
import { REGISTRY } from "./registry";

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, _setLang] = React.useState<"en" | "sw">(
    (localStorage.getItem("pref.lang") as "en" | "sw") || "en"
  );

  const setLang = (l: "en" | "sw") => {
    _setLang(l);
    localStorage.setItem("pref.lang", l);
    document.documentElement.lang = l;
  };

  React.useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key: string, fallback?: string) => {
    const dict = REGISTRY[lang]["common"];
    return dict[key] ?? fallback ?? key;
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}
