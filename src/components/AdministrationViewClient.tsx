"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { MADRASAH_DATA } from "@/data/madrasah-data";

export default function AdministrationViewClient({
  chairmanPhotoUrl,
  principalPhotoUrl,
}: {
  chairmanPhotoUrl: string | null;
  principalPhotoUrl: string | null;
}) {
  const { locale, t } = useLanguage();

  return (
    <div className="max-w-5xl mx-auto px-4 py-14 space-y-10">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-brand-900">
          {t("adminBoardTitle")}
        </h1>
        <p className="text-sm text-brand-700 mt-1">
          {MADRASAH_DATA.foundation[locale]}
        </p>
      </div>

      {(["chairman", "principal"] as const).map((key) => {
        const leader = MADRASAH_DATA.leadership[key];
        const photoUrl = key === "chairman" ? chairmanPhotoUrl : principalPhotoUrl;

        return (
          <article
            key={key}
            className="bg-white rounded-2xl p-6 sm:p-10 border border-brand-200 shadow-xs space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 pb-6 border-b border-brand-100">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={leader.name[locale]}
                  className="w-28 h-28 rounded-2xl object-cover border-2 border-brand-300 shrink-0"
                />
              ) : (
                <div className="w-28 h-28 rounded-2xl bg-brand-100 border border-brand-300 flex items-center justify-center text-brand-700 text-2xl font-bold shrink-0">
                  {leader.name.bn.charAt(0)}
                </div>
              )}

              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold mb-2">
                  {leader.role[locale]}
                </span>
                <h2 className="text-2xl font-bold text-brand-900">
                  {leader.name[locale]}
                </h2>
                <p className="text-sm text-brand-700 mt-1">{leader.qual[locale]}</p>
                <p className="text-xs text-brand-600 mt-1">{leader.bio[locale]}</p>
              </div>
            </div>
            <p className="text-base text-brand-900 leading-relaxed whitespace-pre-line">
              {leader.msg[locale]}
            </p>
          </article>
        );
      })}
    </div>
  );
}
