"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { MADRASAH_DATA } from "@/data/madrasah-data";
import HeroSection from "./HeroSection";
import LeadershipSection from "./LeadershipSection";
import PhotoGallerySection, { GalleryPhotoItem } from "./PhotoGallerySection";

export default function HomeViewClient({
  settings,
  latestNoticeTitle,
  galleryPhotos,
}: {
  settings: {
    heroMode: "slider" | "video";
    heroVideoUrl: string | null;
    heroSlides: string[];
    chairmanPhoto: string | null;
    principalPhoto: string | null;
  };
  latestNoticeTitle: string | null;
  galleryPhotos: GalleryPhotoItem[];
}) {
  const { locale, t } = useLanguage();
  const tickerText = latestNoticeTitle || MADRASAH_DATA.initialNotices[0].title;

  return (
    <div>
      {/* Breaking Notice Ticker */}
      <div className="bg-brand-100 border-b border-brand-200 py-2.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center gap-3 overflow-hidden">
          <span className="shrink-0 px-3 py-1 rounded-md bg-brand-600 text-white text-xs font-bold">
            {t("breakingLabel")}
          </span>
          <Link
            href="/notices"
            className="text-xs sm:text-sm font-semibold text-brand-900 hover:text-brand-600 truncate text-start"
          >
            {tickerText}
          </Link>
        </div>
      </div>

      {/* Full-Width Hero */}
      <HeroSection
        heroMode={settings.heroMode}
        heroVideoUrl={settings.heroVideoUrl}
        heroSlides={settings.heroSlides}
      />

      {/* Key Facts Bar */}
      <section className="max-w-7xl mx-auto px-4 -mt-8 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {MADRASAH_DATA.stats.map((stat, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-5 border border-brand-200 shadow-xs text-center"
            >
              <p className="text-xs text-brand-600 font-semibold">{stat.label[locale]}</p>
              <p className="text-xl sm:text-2xl font-bold text-brand-900 mt-1">
                {stat.value[locale]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 Departments & 4 Education Boards */}
      <section className="py-16 px-4 max-w-7xl mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            {t("navAcademics")}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-900 mt-1">
            {t("departmentsHeading")}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MADRASAH_DATA.departments.map((dept) => (
            <div
              key={dept.slug}
              className="bg-white rounded-2xl p-6 border border-brand-200 hover:border-brand-400 shadow-xs flex flex-col justify-between"
            >
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold mb-3">
                  {dept.badge[locale]}
                </span>
                <h3 className="text-lg font-bold text-brand-900 mb-2">
                  {dept.name[locale]}
                </h3>
                <p className="text-sm text-brand-700 leading-relaxed">
                  {dept.desc[locale]}
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-brand-100">
                <Link
                  href="/academics"
                  className="text-xs font-bold text-brand-600 hover:text-brand-800"
                >
                  {t("readMore")}
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-surface-cream rounded-2xl p-6 border border-brand-200">
          <h3 className="text-sm font-bold text-brand-900 mb-4">{t("boardsHeading")}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {MADRASAH_DATA.boards.map((board, idx) => (
              <div
                key={idx}
                className="bg-white px-4 py-3 rounded-xl border border-brand-200 text-xs sm:text-sm font-semibold text-brand-900"
              >
                ✦ {board[locale]}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Messages (Live DB Portraits) */}
      <LeadershipSection
        chairmanPhoto={settings.chairmanPhoto}
        principalPhoto={settings.principalPhoto}
      />

      {/* 16 Features & 6 Goals */}
      <section className="py-16 px-4 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 sm:p-8 border border-brand-200">
          <h2 className="text-xl sm:text-2xl font-bold text-brand-900 mb-6">
            {t("featuresHeading")}
          </h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            {MADRASAH_DATA.features.map((feat, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-brand-50 border border-brand-100 text-brand-900"
              >
                ✦ {feat}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-brand-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-brand-300 mb-6">{t("goalsHeading")}</h2>
            <ul className="space-y-3.5 text-sm text-brand-100">
              {MADRASAH_DATA.goals.map((goal, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link
            href="/admission"
            className="mt-8 block text-center w-full py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm transition"
          >
            {t("applyNow")}
          </Link>
        </div>
      </section>

      {/* Achievements */}
      <section className="py-10 px-4 max-w-7xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-brand-900 text-center mb-8">
          {t("achievementsHeading")}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {MADRASAH_DATA.achievements.map((ach, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-6 border border-brand-200 shadow-xs space-y-2"
            >
              <span className="inline-block px-2.5 py-1 rounded bg-brand-100 text-brand-700 text-xs font-bold">
                সাফল্য
              </span>
              <h3 className="font-bold text-brand-900 text-base">{ach.title}</h3>
              <p className="text-xs text-brand-700">{ach.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Supabase Photo Gallery */}
      <PhotoGallerySection photos={galleryPhotos} standalone={false} />
    </div>
  );
}
