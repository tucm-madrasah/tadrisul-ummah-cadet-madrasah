"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { Locale } from "@/data/madrasah-data";

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();

  const options: { code: Locale; label: string; extraClass?: string }[] = [
    { code: "bn", label: "বাংলা" },
    { code: "en", label: "English" },
    { code: "ar", label: "العربية", extraClass: "font-ar" },
  ];

  return (
    <div
      className="inline-flex rounded-lg bg-brand-800 p-0.5 border border-brand-700"
      role="group"
      aria-label="Language Switcher"
    >
      {options.map((opt) => (
        <button
          key={opt.code}
          type="button"
          onClick={() => setLocale(opt.code)}
          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
            opt.extraClass || ""
          } ${
            locale === opt.code
              ? "bg-brand-500 text-white"
              : "text-brand-200 hover:text-white"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
