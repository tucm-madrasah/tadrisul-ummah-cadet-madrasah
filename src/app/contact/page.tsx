"use client";

import React, { useState } from "react";
import { MADRASAH_DATA } from "@/data/madrasah-data";
import { useLanguage } from "@/context/LanguageContext";

export default function ContactPage() {
  const { locale, t } = useLanguage();
  const [submitting, setSubmitting] = useState(false);
  const [statusType, setStatusType] = useState<"idle" | "success" | "error">("idle");
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [form, setForm] = useState({
    sender_name: "",
    phone: "",
    subject: "",
    message: "",
    website: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setStatusType("idle");
    setFeedbackText(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "বার্তা পাঠানো যায়নি।");
      }

      setStatusType("success");
      setFeedbackText(t("contactSuccess"));
      setForm({ sender_name: "", phone: "", subject: "", message: "", website: "" });
    } catch (err) {
      setStatusType("error");
      setFeedbackText(err instanceof Error ? err.message : "ত্রুটি ঘটেছে।");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-14 space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-brand-900">{t("contactTitle")}</h1>
        <p className="text-sm text-brand-700 mt-1">{MADRASAH_DATA.name[locale]}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          {MADRASAH_DATA.campuses.map((campus) => (
            <div
              key={campus.id}
              className="bg-white rounded-2xl p-6 border border-brand-200"
            >
              <h2 className="font-bold text-brand-900">{campus.title[locale]}</h2>
              <p className="text-sm text-brand-700 mt-1">{campus.address[locale]}</p>
            </div>
          ))}

          <div className="bg-surface-cream rounded-2xl p-6 border border-brand-200 space-y-2 text-sm">
            <p dir="ltr">
              <strong>Phone:</strong> 01901-173101, 01861-551466
            </p>
            <p dir="ltr">
              <strong>WhatsApp:</strong> {MADRASAH_DATA.contact.whatsappDisplay}
            </p>
            <p dir="ltr">
              <strong>Email:</strong> {MADRASAH_DATA.contact.email}
            </p>
            <p dir="ltr">
              <strong>Facebook:</strong> facebook.com/tucmbd
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${MADRASAH_DATA.contact.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
              >
                WhatsApp
              </a>
              <a
                href={MADRASAH_DATA.contact.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
              >
                Google Maps ↗
              </a>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-6 sm:p-8 border border-brand-200 space-y-4"
        >
          <h2 className="text-xl font-bold text-brand-900">{t("contactFormTitle")}</h2>

          {statusType === "success" && feedbackText && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-semibold"
            >
              {feedbackText}
            </div>
          )}

          {statusType === "error" && feedbackText && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold"
            >
              {feedbackText}
            </div>
          )}

          {/* Honeypot Spam Trap */}
          <input
            type="text"
            name="website"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
          />

          <div>
            <label className="block text-xs font-bold text-brand-800 mb-1">
              {t("labelYourName")}
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={form.sender_name}
              onChange={(e) => setForm({ ...form, sender_name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-brand-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-800 mb-1">
              {t("labelPhone")}
            </label>
            <input
              type="tel"
              required
              pattern="01[3-9][0-9]{8}"
              placeholder="01XXXXXXXXX"
              dir="ltr"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-brand-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-800 mb-1">
              {t("labelSubject")}
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={150}
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-brand-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-800 mb-1">
              {t("labelMessage")}
            </label>
            <textarea
              rows={4}
              required
              minLength={10}
              maxLength={1200}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-brand-200 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold text-sm cursor-pointer transition"
          >
            {submitting ? t("btnSending") : t("btnSendMessage")}
          </button>
        </form>
      </div>
    </div>
  );
}
