"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { MADRASAH_DATA } from "@/data/madrasah-data";

export interface HeroMediaConfig {
  heroMode?: "slider" | "video";
  heroVideoUrl?: string | null;
  heroSlides?: string[];
}

export default function HeroSection({
  heroMode = "slider",
  heroVideoUrl = null,
  heroSlides = [],
}: HeroMediaConfig) {
  const { locale, t } = useLanguage();
  const [slideIdx, setSlideIdx] = useState(0);

  const slides = Array.isArray(heroSlides) ? heroSlides.filter(Boolean) : [];
  const isVideo = heroMode === "video" && Boolean(heroVideoUrl);

  useEffect(() => {
    if (isVideo || slides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isVideo, slides.length]);

  return (
    <section
      className={`relative w-full overflow-hidden bg-brand-900 ${
        isVideo
          ? "aspect-video max-h-[680px]"
          : "min-h-[560px] lg:min-h-[650px] flex items-center"
      }`}
    >
      {isVideo && heroVideoUrl ? (
        <video
          src={heroVideoUrl}
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
      ) : slides.length > 0 ? (
        slides.map((src, idx) => (
          <img
            key={idx}
            src={src}
            alt={`Campus Hero ${idx + 1}`}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              idx === slideIdx ? "opacity-100" : "opacity-0"
            }`}
          />
        ))
      ) : (
        <div className="absolute inset-0 hero-fallback-bg" />
      )}

      {/* Overlay & Hero Text: Only shown in Slider/Fallback mode so Video remains 100% clean */}
      {!isVideo && (
        <>
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A1109]/92 via-[#2B1E12]/78 to-[#2B1E12]/55" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 py-16 lg:py-24 w-full">
            <div className="max-w-3xl space-y-6 text-white">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/30 border border-brand-300/40 backdrop-blur-xs text-brand-100 text-xs sm:text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-amber-300" />
                <span>{MADRASAH_DATA.foundation[locale]} • ২০১৫ খ্রি.</span>
              </div>

              <p className="font-arDisplay text-2xl sm:text-4xl text-brand-300 font-bold tracking-wide">
                {MADRASAH_DATA.name.ar}
              </p>

              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight text-white">
                {MADRASAH_DATA.name[locale]}
              </h2>

              <p className="text-lg sm:text-2xl text-amber-100 font-semibold border-s-4 border-brand-400 ps-4">
                “{MADRASAH_DATA.slogan[locale]}”
              </p>

              <p className="text-sm sm:text-base text-brand-100/90 leading-relaxed max-w-2xl">
                {MADRASAH_DATA.departments[0].desc[locale]}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/admission"
                  className="px-6 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm sm:text-base shadow-lg transition"
                >
                  {t("applyNow")} →
                </Link>
                <Link
                  href="/academics"
                  className="px-6 py-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 font-semibold text-sm sm:text-base transition"
                >
                  {t("navAcademics")}
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
