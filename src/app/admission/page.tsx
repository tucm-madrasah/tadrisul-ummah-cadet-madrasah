"use client";

import React, { useState } from "react";
import { MADRASAH_DATA } from "@/data/madrasah-data";
import { useLanguage } from "@/context/LanguageContext";

export default function AdmissionPage() {
  const { locale, t } = useLanguage();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    application_no: string;
    student_name_bn: string;
    student_name_en: string;
    applying_class_name: string;
    campus_code: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const formData = new FormData(e.currentTarget);
      const res = await fetch("/api/admission", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "আবেদন জমা দেওয়া যায়নি।");
      }

      setReceipt(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ত্রুটি ঘটেছে।");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-14 space-y-12">
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 sm:p-8 border border-brand-200 space-y-5">
          <span className="inline-block px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold">
            {t("admissionBadge")}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-brand-900">
            {t("admissionTitle")}
          </h1>
          <p className="text-sm text-brand-700">{t("admissionSubtitle")}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            {MADRASAH_DATA.admission.ageCriteria.map((item, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-brand-50 border border-brand-200">
                <strong>{item.age}:</strong> {item.label}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface-cream rounded-2xl p-6 sm:p-8 border border-brand-200 space-y-4">
          <h2 className="text-lg font-bold text-brand-900">{t("requiredDocsTitle")}</h2>
          <ul className="space-y-2.5 text-sm text-brand-900">
            {MADRASAH_DATA.admission.requiredDocuments.map((doc, idx) => (
              <li key={idx}>✦ {doc}</li>
            ))}
          </ul>
        </div>
      </div>

      {receipt ? (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl p-8 border-2 border-emerald-600 shadow-md text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-2xl font-bold">
            ✓
          </div>
          <h2 className="text-2xl font-bold text-brand-900">
            {t("admissionSuccessTitle")}
          </h2>
          <div className="bg-brand-50 rounded-xl p-5 border border-brand-200 text-start space-y-2 text-sm">
            <p>
              <strong>Tracking ID:</strong>{" "}
              <span className="font-mono font-bold text-brand-700">
                {receipt.application_no}
              </span>
            </p>
            <p>
              <strong>{t("labelStudentNameBn")}:</strong> {receipt.student_name_bn} (
              {receipt.student_name_en})
            </p>
            <p>
              <strong>{t("labelClass")}:</strong> {receipt.applying_class_name}
            </p>
            <p>
              <strong>{t("labelCampus")}:</strong>{" "}
              {receipt.campus_code === "campus-1"
                ? MADRASAH_DATA.campuses[0].shortTitle[locale]
                : MADRASAH_DATA.campuses[1].shortTitle[locale]}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-6 py-3 rounded-xl bg-brand-600 text-white font-semibold text-sm cursor-pointer no-print"
          >
            {t("btnPrintSlip")}
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-6 sm:p-10 border border-brand-200 shadow-xs space-y-6"
        >
          <div className="border-b border-brand-100 pb-4">
            <h2 className="text-2xl font-bold text-brand-900">
              {t("admissionFormTitle")}
            </h2>
            <p className="text-xs text-brand-700 mt-1">{t("admissionFormNote")}</p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold"
            >
              {errorMsg}
            </div>
          )}

          <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />

          <div className="grid md:grid-cols-2 gap-5 text-sm">
            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelStudentNameBn")}
              </label>
              <input
                name="student_name_bn"
                type="text"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelStudentNameEn")}
              </label>
              <input
                name="student_name_en"
                type="text"
                required
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelDob")}
              </label>
              <input
                name="date_of_birth"
                type="date"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelBirthReg")}
              </label>
              <input
                name="birth_reg_no"
                type="text"
                required
                pattern="[0-9]{10,17}"
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelGender")}
              </label>
              <select
                name="gender"
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white"
              >
                <option value="male">{t("genderMale")}</option>
                <option value="female">{t("genderFemale")}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelDepartment")}
              </label>
              <select
                name="department_slug"
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white"
              >
                {MADRASAH_DATA.departments.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name[locale]} ({d.badge[locale]})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelClass")}
              </label>
              <select
                name="applying_class_name"
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white"
              >
                <option value="প্রি-প্লে">প্রি-প্লে (Pre-Play / ৩+)</option>
                <option value="প্লে">প্লে (Play / ৪+)</option>
                <option value="নার্সারি">নার্সারি (Nursery / ৫+)</option>
                <option value="প্রথম শ্রেণি">প্রথম শ্রেণি (Class 1 / ৬+)</option>
                <option value="দ্বিতীয় শ্রেণি">দ্বিতীয় শ্রেণি (Class 2 / ৭+)</option>
                <option value="তৃতীয় শ্রেণি">তৃতীয় শ্রেণি (Class 3 / ৮+)</option>
                <option value="চতুর্থ শ্রেণি">চতুর্থ শ্রেণি (Class 4 / ৯+)</option>
                <option value="পঞ্চম শ্রেণি">পঞ্চম শ্রেণি (Class 5 / ১০+)</option>
                <option value="ষষ্ঠ শ্রেণি">ষষ্ঠ শ্রেণি (Class 6)</option>
                <option value="সপ্তম শ্রেণি">সপ্তম শ্রেণি (Class 7)</option>
                <option value="অষ্টম শ্রেণি">অষ্টম শ্রেণি (Class 8)</option>
                <option value="নবম শ্রেণি">নবম শ্রেণি (Class 9)</option>
                <option value="নূরানি বিভাগ">নূরানি বিভাগ (Noorani)</option>
                <option value="নাজেরা বিভাগ">নাজেরা বিভাগ (Nazera)</option>
                <option value="প্রি-হিফজ বিভাগ">প্রি-হিফজ বিভাগ (Pre-Hifz)</option>
                <option value="হিফজুল কুরআন বিভাগ">হিফজুল কুরআন বিভাগ (Hifzul Quran)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelResidence")}
              </label>
              <select
                name="residence_type"
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white"
              >
                <option value="non_residential">{t("resNonRes")}</option>
                <option value="residential">{t("resRes")}</option>
                <option value="day_care">{t("resDayCare")}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelCampus")}
              </label>
              <select
                name="campus_code"
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200 bg-white"
              >
                <option value="campus-1">
                  {MADRASAH_DATA.campuses[0].shortTitle[locale]}
                </option>
                <option value="campus-2">
                  {MADRASAH_DATA.campuses[1].shortTitle[locale]}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelFather")}
              </label>
              <input
                name="father_name"
                type="text"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelMother")}
              </label>
              <input
                name="mother_name"
                type="text"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelGuardianPhone")}
              </label>
              <input
                name="guardian_phone"
                type="tel"
                required
                pattern="01[3-9][0-9]{8}"
                placeholder="01XXXXXXXXX"
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelGuardianNid")}
              </label>
              <input
                name="guardian_nid"
                type="text"
                required
                pattern="[0-9]{10,17}"
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelAddress")}
              </label>
              <input
                name="present_address"
                type="text"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-brand-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelPhotoFile")}
              </label>
              <input
                name="student_photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-800 mb-1.5">
                {t("labelBirthCertFile")}
              </label>
              <input
                name="birth_cert"
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                className="text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-bold text-sm sm:text-base cursor-pointer"
          >
            {submitting ? t("btnSubmitting") : t("btnSubmitAdmission")}
          </button>
        </form>
      )}
    </div>
  );
}
