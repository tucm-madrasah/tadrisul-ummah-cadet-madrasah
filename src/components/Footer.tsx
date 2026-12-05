"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { MADRASAH_DATA } from "@/data/madrasah-data";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-brand-900 text-brand-100 border-t border-brand-800 no-print">
      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-3">
          <p className="font-arDisplay text-xl text-brand-300 font-bold">
            {MADRASAH_DATA.name.ar}
          </p>
          <h2 className="text-lg font-bold text-white">{t("brandName")}</h2>
          <p className="text-xs text-brand-200 leading-relaxed">
            “দ্বীনি জ্ঞান, সুন্দর চরিত্র, আলোকিত জীবন” — ২০১৫ খ্রিস্টাব্দে প্রতিষ্ঠিত। পরিচালনায়: তাদরীসুল উম্মাহ ফাউন্ডেশন।
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <a
              href={`https://wa.me/${MADRASAH_DATA.contact.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition"
            >
              WhatsApp
            </a>
            <a
              href={MADRASAH_DATA.contact.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-brand-800 hover:bg-brand-700 text-brand-100 text-xs font-semibold border border-brand-700 transition"
            >
              Facebook ↗
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-white font-semibold text-sm mb-4 pb-2 border-b border-brand-800">
            {t("footerQuickLinks")}
          </h3>
          <ul className="space-y-2 text-xs text-brand-200">
            <li><Link href="/about" className="hover:text-white transition">{t("navAbout")}</Link></li>
            <li><Link href="/administration" className="hover:text-white transition">{t("navAdministration")}</Link></li>
            <li><Link href="/academics" className="hover:text-white transition">{t("navAcademics")}</Link></li>
            <li><Link href="/teachers" className="hover:text-white transition">{t("navTeachers")}</Link></li>
            <li><Link href="/gallery" className="hover:text-white transition">{t("navGallery")}</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-white transition">{t("footerPrivacy")}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-semibold text-sm mb-4 pb-2 border-b border-brand-800">
            {t("footerAcademicLinks")}
          </h3>
          <ul className="space-y-2 text-xs text-brand-200">
            <li><Link href="/admission" className="hover:text-white transition">{t("navAdmission")}</Link></li>
            <li><Link href="/notices" className="hover:text-white transition">{t("navNotices")}</Link></li>
            <li><Link href="/results" className="hover:text-white transition">{t("navResults")}</Link></li>
            <li><Link href="/attendance" className="hover:text-white transition">{t("navAttendance")}</Link></li>
            <li><Link href="/routine" className="hover:text-white transition">{t("navRoutine")}</Link></li>
            <li><Link href="/contact" className="hover:text-white transition">{t("navContact")}</Link></li>
          </ul>
        </div>

        <div className="space-y-3 text-xs text-brand-200">
          <h3 className="text-white font-semibold text-sm mb-3 pb-2 border-b border-brand-800">
            {t("campusTitle")}
          </h3>
          <p><strong className="text-brand-300">ক্যাম্পাস-১:</strong> সরকারি পুকুরপাড় / সরকারি পুকুর রোড, খরমপট্টি, কিশোরগঞ্জ।</p>
          <p><strong className="text-brand-300">ক্যাম্পাস-২:</strong> কাঁচা বাজার, পুকুরপাড়, গাইটাল, কিশোরগঞ্জ।</p>
          <p dir="ltr">মোবাইল: 01901-173101, 01861-551466</p>
          <p dir="ltr">ইমেইল: tadrisulummahc@gmail.com</p>
        </div>
      </div>

      <div className="border-t border-brand-800 py-4 px-4 text-xs text-brand-300">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>{t("copyright")}</p>
        </div>
      </div>
    </footer>
  );
}
