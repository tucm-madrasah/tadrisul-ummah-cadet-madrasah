"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { MADRASAH_DATA } from "@/data/madrasah-data";

export default function AboutPage() {
  const { locale, t } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto px-4 py-14 space-y-10">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold text-brand-600 uppercase">
          {MADRASAH_DATA.foundation[locale]}
        </span>
        <h1 className="text-3xl font-bold text-brand-900">{t("aboutTitle")}</h1>
        <p className="text-sm sm:text-base text-brand-800 leading-relaxed">
          {MADRASAH_DATA.leadership.chairman.msg[locale]}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {MADRASAH_DATA.campuses.map((campus) => (
          <div
            key={campus.id}
            className="bg-white rounded-2xl p-6 border border-brand-200 space-y-2"
          >
            <span className="text-xs font-bold text-brand-600">
              {campus.id === "campus-1" ? t("mainCampusTag") : t("branchCampusTag")}
            </span>
            <h2 className="text-xl font-bold text-brand-900">
              {campus.title[locale]}
            </h2>
            <p className="text-sm text-brand-700">{campus.address[locale]}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-brand-200">
        <h2 className="text-xl font-bold text-brand-900 mb-5">
          {t("featuresHeading")}
        </h2>
        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          {MADRASAH_DATA.features.map((feat, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-brand-50 border border-brand-100">
              ✦ {feat}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
