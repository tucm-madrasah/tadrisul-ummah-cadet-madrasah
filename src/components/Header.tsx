"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Phone, Menu, X, GraduationCap } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { MADRASAH_DATA } from "@/data/madrasah-data";
import LanguageSwitcher from "./LanguageSwitcher";
import { DesktopNavigation, MobileNavigation } from "./Navigation";

export default function Header({ logoUrl }: { logoUrl?: string | null }) {
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* 1. Top Institutional Utility Bar & Trilingual Switcher */}
      <div className="bg-brand-900 text-brand-100 text-xs py-2 px-4 border-b border-brand-800 no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="tel:01901173101"
              className="inline-flex items-center gap-1.5 hover:text-white transition"
            >
              <Phone className="w-3.5 h-3.5 text-brand-300" />
              <span dir="ltr">01901-173101, 01861-551466</span>
            </a>
            <a
              href={`https://wa.me/${MADRASAH_DATA.contact.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 transition"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span dir="ltr">WhatsApp: {MADRASAH_DATA.contact.whatsappDisplay}</span>
            </a>
          </div>

          <div className="flex items-center gap-2.5 ms-auto">
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      {/* 2. Sticky Main Header & Multi-Page Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-brand-200 shadow-xs no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2 sm:gap-3">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 text-start min-w-0 flex-1 xl:flex-initial">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-brand-100 border border-brand-300 flex flex-col items-center justify-center text-brand-700 overflow-hidden shrink-0">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="TUCM Logo"
                  className="w-full h-full object-contain p-1 bg-white"
                />
              ) : (
                <>
                  <GraduationCap className="w-6 h-6 text-brand-600" />
                  <span className="text-[9px] font-bold tracking-wider">TUCM</span>
                </>
              )}
            </div>
            <div>
              <p className="font-arDisplay text-xs text-brand-600 font-bold leading-tight">
                {MADRASAH_DATA.name.ar}
              </p>
              <h1 className="text-sm sm:text-lg font-bold text-brand-900 leading-snug line-clamp-2">
                {t("brandName")}
              </h1>
              <p className="text-[11px] text-brand-600 hidden sm:block">
                {t("foundation")}
              </p>
            </div>
          </Link>

          <DesktopNavigation />

          <div className="flex items-center gap-2">
            <Link
              href="/admission"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs sm:text-sm font-semibold shadow-xs transition"
            >
              {t("applyNow")}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Navigation"
              className="xl:hidden shrink-0 p-3 rounded-xl border border-brand-200 text-brand-900 hover:bg-brand-50 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <MobileNavigation isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      </header>
    </>
  );
}
