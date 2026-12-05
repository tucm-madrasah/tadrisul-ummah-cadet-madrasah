"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { MADRASAH_DATA } from "@/data/madrasah-data";

export function NoticesListClient({
  notices,
}: {
  notices: Array<{
    id: string;
    title_bn: string;
    title_en?: string | null;
    title_ar?: string | null;
    content_bn: string;
    content_en?: string | null;
    content_ar?: string | null;
    category: string;
    published_at: string;
    attachment_url?: string | null;
  }>;
}) {
  const { locale, t } = useLanguage();

  const pick = (bn: string, en?: string | null, ar?: string | null) => {
    if (locale === "ar" && ar) return ar;
    if (locale === "en" && en) return en;
    return bn;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-14 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-brand-900">{t("noticesTitle")}</h1>
        <p className="text-sm text-brand-700 mt-1">{t("noticesSubtitle")}</p>
      </div>

      <div className="space-y-4">
        {notices.length > 0
          ? notices.map((n) => (
              <article
                key={n.id}
                className="bg-white rounded-2xl p-6 border border-brand-200 shadow-xs space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-brand-600">
                  <span className="px-2.5 py-0.5 rounded bg-brand-100 text-brand-800 font-bold">
                    {n.category}
                  </span>
                  <span dir="ltr">{n.published_at}</span>
                </div>
                <h2 className="text-xl font-bold text-brand-900">
                  {pick(n.title_bn, n.title_en, n.title_ar)}
                </h2>
                <p className="text-sm text-brand-800 leading-relaxed whitespace-pre-line">
                  {pick(n.content_bn, n.content_en, n.content_ar)}
                </p>
                {n.attachment_url && (
                  <div className="pt-2">
                    <a
                      href={n.attachment_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
                    >
                      {t("downloadAttachment")}
                    </a>
                  </div>
                )}
              </article>
            ))
          : MADRASAH_DATA.initialNotices.map((n) => (
              <article
                key={n.id}
                className="bg-white rounded-2xl p-6 border border-brand-200 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-brand-600">
                  <span className="px-2.5 py-0.5 rounded bg-brand-100 text-brand-800 font-bold">
                    {n.category}
                  </span>
                  <span dir="ltr">{n.date}</span>
                </div>
                <h2 className="text-xl font-bold text-brand-900">{n.title}</h2>
                <p className="text-sm text-brand-800 leading-relaxed">{n.content}</p>
              </article>
            ))}
      </div>
    </div>
  );
}

export function ResultsListClient({
  exams,
}: {
  exams: Array<{
    id: string;
    academic_year: string;
    class_label: string;
    term_name_bn: string;
    term_name_en?: string | null;
    result_sheet_url?: string | null;
  }>;
}) {
  const { locale, t } = useLanguage();

  return (
    <div className="max-w-6xl mx-auto px-4 py-14 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-brand-900">{t("resultsTitle")}</h1>
        <p className="text-sm text-brand-700 mt-1">{t("resultsSubtitle")}</p>
      </div>

      {exams.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-brand-300 p-12 text-center text-sm text-brand-800">
          {t("emptyResults")}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {exams.map((ex) => (
            <div
              key={ex.id}
              className="bg-white rounded-2xl p-6 border border-brand-200 flex items-center justify-between gap-4"
            >
              <div>
                <span className="text-xs font-bold text-brand-600">
                  {ex.academic_year} • {ex.class_label}
                </span>
                <h2 className="text-lg font-bold text-brand-900 mt-1">
                  {locale === "en" && ex.term_name_en ? ex.term_name_en : ex.term_name_bn}
                </h2>
              </div>
              {ex.result_sheet_url && (
                <a
                  href={ex.result_sheet_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold shrink-0"
                >
                  {t("downloadResult")}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AttendanceListClient({
  records,
}: {
  records: Array<{
    id: string;
    attendance_date: string;
    class_label: string;
    total_students: number;
    present_students: number;
    absent_students: number;
    sheet_file_url?: string | null;
  }>;
}) {
  const { t } = useLanguage();

  return (
    <div className="max-w-6xl mx-auto px-4 py-14 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-brand-900">{t("attendanceTitle")}</h1>
        <p className="text-sm text-brand-700 mt-1">{t("attendanceSubtitle")}</p>
      </div>

      {records.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-brand-300 p-12 text-center text-sm text-brand-800">
          {t("emptyAttendance")}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-brand-200 overflow-x-auto">
          <table className="w-full text-sm text-start">
            <thead className="bg-brand-100 text-brand-900 font-bold">
              <tr>
                <th className="p-4">{t("colDate")}</th>
                <th className="p-4">{t("colClass")}</th>
                <th className="p-4">{t("colTotal")}</th>
                <th className="p-4">{t("colPresent")}</th>
                <th className="p-4">{t("colAbsent")}</th>
                <th className="p-4">{t("colSheet")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100">
              {records.map((r) => (
                <tr key={r.id}>
                  <td className="p-4" dir="ltr">{r.attendance_date}</td>
                  <td className="p-4 font-bold">{r.class_label}</td>
                  <td className="p-4">{r.total_students}</td>
                  <td className="p-4 text-emerald-700 font-bold">{r.present_students}</td>
                  <td className="p-4 text-red-700">{r.absent_students}</td>
                  <td className="p-4">
                    {r.sheet_file_url ? (
                      <a
                        href={r.sheet_file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-brand-600 hover:underline"
                      >
                        {t("downloadShort")}
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function RoutineListClient({
  routines,
}: {
  routines: Array<{
    id: string;
    class_label: string;
    title_bn: string;
    title_en?: string | null;
    routine_file_url: string;
  }>;
}) {
  const { locale, t } = useLanguage();

  return (
    <div className="max-w-6xl mx-auto px-4 py-14 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-brand-900">{t("routineTitle")}</h1>
        <p className="text-sm text-brand-700 mt-1">{t("routineSubtitle")}</p>
      </div>

      {routines.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-brand-300 p-12 text-center text-sm text-brand-800">
          {t("emptyRoutine")}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {routines.map((rt) => (
            <div
              key={rt.id}
              className="bg-white rounded-2xl p-6 border border-brand-200 flex items-center justify-between gap-4"
            >
              <div>
                <span className="text-xs font-bold text-brand-600">{rt.class_label}</span>
                <h2 className="text-lg font-bold text-brand-900 mt-1">
                  {locale === "en" && rt.title_en ? rt.title_en : rt.title_bn}
                </h2>
              </div>
              <a
                href={rt.routine_file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold shrink-0"
              >
                {t("downloadRoutine")}
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
