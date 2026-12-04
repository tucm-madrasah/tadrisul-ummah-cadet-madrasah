"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { MADRASAH_DATA } from "@/data/madrasah-data";

export default function AcademicsPage() {
  const { locale, t } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto px-4 py-14 space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-brand-900">বিভাগ ও শ্রেণিসমূহ</h1>
        <p className="text-sm text-brand-700 mt-1">
          শিক্ষার মাধ্যম: বাংলা, ইংরেজি, আরবি ও হিফজ • আবাসিক, অনাবাসিক ও ডে-কেয়ার
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {MADRASAH_DATA.departments.map((dept) => (
          <div
            key={dept.slug}
            className="bg-white rounded-2xl p-6 sm:p-8 border border-brand-200 space-y-3"
          >
            <span className="inline-block px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold">
              {dept.badge[locale]}
            </span>
            <h2 className="text-xl font-bold text-brand-900">{dept.name[locale]}</h2>
            <p className="text-sm text-brand-700 leading-relaxed">{dept.desc[locale]}</p>
          </div>
        ))}
      </div>

      <div className="bg-surface-cream rounded-2xl p-6 sm:p-8 border border-brand-200">
        <h2 className="text-xl font-bold text-brand-900 mb-4">
          {t("boardsHeading")}
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {MADRASAH_DATA.boards.map((board, idx) => (
            <div
              key={idx}
              className="bg-white p-4 rounded-xl border border-brand-200 text-sm font-semibold"
            >
              ✦ {board[locale]}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
