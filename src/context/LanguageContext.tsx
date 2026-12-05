"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Locale } from "@/data/madrasah-data";
import { UI_DICT } from "@/data/translations";

interface LanguageContextType {
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (lang: Locale) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  locale: "bn",
  dir: "ltr",
  setLocale: () => {},
  t: (key) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("bn");

  useEffect(() => {
    const saved = window.localStorage.getItem("tucm_ui_locale") as Locale | null;
    if (saved && (saved === "bn" || saved === "en" || saved === "ar")) {
      setLocaleState(saved);
    }
  }, []);

  const setLocale = (lang: Locale) => {
    setLocaleState(lang);
    window.localStorage.setItem("tucm_ui_locale", lang);
  };

  const dir: "ltr" | "rtl" = locale === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  const t = (key: string) => {
    return UI_DICT[locale]?.[key] || UI_DICT.bn[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ locale, dir, setLocale, t }}>
      <div
        dir={dir}
        className={
          locale === "ar"
            ? "font-ar text-right leading-[1.85]"
            : locale === "en"
            ? "font-en text-left"
            : "font-bn text-left"
        }
      >
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
