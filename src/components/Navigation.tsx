"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";

export const NAV_LINKS = [
  { href: "/", key: "navHome" },
  { href: "/about", key: "navAbout" },
  { href: "/administration", key: "navAdministration" },
  { href: "/academics", key: "navAcademics" },
  { href: "/teachers", key: "navTeachers" },
  { href: "/notices", key: "navNotices" },
  { href: "/results", key: "navResults" },
  { href: "/attendance", key: "navAttendance" },
  { href: "/routine", key: "navRoutine" },
  { href: "/gallery", key: "navGallery" },
  { href: "/contact", key: "navContact" },
];

export function DesktopNavigation() {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <nav className="hidden xl:flex items-center gap-1 text-sm font-medium" aria-label="Main Navigation">
      {NAV_LINKS.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-2.5 py-2 rounded-lg text-xs 2xl:text-sm transition ${
              isActive
                ? "bg-brand-100 text-brand-800 font-bold"
                : "text-brand-900/80 hover:text-brand-700 hover:bg-brand-50"
            }`}
          >
            {t(item.key)}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNavigation({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="xl:hidden border-t border-brand-200 bg-white px-4 py-4 space-y-3 shadow-lg max-h-[calc(100dvh-5rem)] overflow-y-auto">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {NAV_LINKS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`min-h-11 px-3 py-3 rounded-xl text-sm font-semibold border text-start transition ${
                isActive
                  ? "bg-brand-500 text-white border-brand-500"
                  : "bg-white text-brand-900 border-brand-200 hover:bg-brand-50"
              }`}
            >
              {t(item.key)}
            </Link>
          );
        })}
      </div>
      <Link
        href="/admission"
        onClick={onClose}
        className="block w-full text-center py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm transition"
      >
        {t("applyNow")}
      </Link>
    </div>
  );
}
