"use client";

import React, { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

export interface TeacherRow {
  id: string;
  category: "teacher" | "staff";
  name_bn: string;
  name_en?: string | null;
  name_ar?: string | null;
  designation_bn: string;
  designation_en?: string | null;
  qualification_bn: string;
  qualification_en?: string | null;
  photo_url?: string | null;
}

export default function TeachersListClient({ members }: { members: TeacherRow[] }) {
  const { locale, t } = useLanguage();
  const [filter, setFilter] = useState<"all" | "teacher" | "staff">("all");

  const list = filter === "all" ? members : members.filter((m) => m.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-brand-900">{t("teachersTitle")}</h1>
          <p className="text-sm text-brand-700 mt-1">{t("teachersSubtitle")}</p>
        </div>

        <div className="flex gap-2">
          {[
            { id: "all", label: t("filterAll") },
            { id: "teacher", label: t("filterTeachers") },
            { id: "staff", label: t("filterStaff") },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as "all" | "teacher" | "staff")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                filter === tab.id
                  ? "bg-brand-500 text-white"
                  : "bg-white border border-brand-200 text-brand-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-brand-300 p-12 text-center space-y-2">
          <p className="text-base font-bold text-brand-900">{t("emptyTeachers")}</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {list.map((m) => {
            const displayName =
              locale === "ar" && m.name_ar
                ? m.name_ar
                : locale === "en" && m.name_en
                ? m.name_en
                : m.name_bn;
            const displayDesig =
              locale === "en" && m.designation_en ? m.designation_en : m.designation_bn;
            const displayQual =
              locale === "en" && m.qualification_en ? m.qualification_en : m.qualification_bn;

            return (
              <div
                key={m.id}
                className="bg-white rounded-2xl p-6 border border-brand-200 text-center space-y-3 shadow-xs"
              >
                {m.photo_url ? (
                  <img
                    src={m.photo_url}
                    alt={displayName}
                    className="w-24 h-24 rounded-full object-cover mx-auto border-2 border-brand-300"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center mx-auto font-bold text-xl">
                    {displayName.charAt(0)}
                  </div>
                )}
                <div>
                  <h2 className="text-lg font-bold text-brand-900">{displayName}</h2>
                  <p className="text-xs font-bold text-brand-600 mt-0.5">{displayDesig}</p>
                  <p className="text-xs text-brand-700 mt-2">{displayQual}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
