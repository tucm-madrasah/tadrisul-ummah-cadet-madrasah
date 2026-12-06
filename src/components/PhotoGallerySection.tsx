"use client";

import React, { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

export interface GalleryPhotoItem {
  id: string;
  title: string;
  category: "campus" | "academic" | "events" | string;
  url: string;
}

export default function PhotoGallerySection({
  photos = [],
  standalone = false,
}: {
  photos?: GalleryPhotoItem[];
  standalone?: boolean;
}) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<string>("all");
  const [lightboxItem, setLightboxItem] = useState<GalleryPhotoItem | null>(null);

  const normalizedFilter = filter.trim().toLowerCase();
  const filtered =
    normalizedFilter === "all"
      ? photos
      : photos.filter(
          (p) => String(p.category || "").trim().toLowerCase() === normalizedFilter
        );

  return (
    <section
      id="photo-gallery"
      className={
        standalone
          ? "max-w-7xl mx-auto px-4 py-14 space-y-8"
          : "py-16 px-4 bg-surface-cream border-y border-brand-200 mt-10"
      }
    >
      <div className={standalone ? "space-y-8" : "max-w-7xl mx-auto space-y-8"}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase text-brand-600">
              PHOTO GALLERY
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-900 mt-1">
              {t("galleryHeading")} ({filtered.length})
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: t("filterAll") },
              { id: "campus", label: t("filterCampus") },
              { id: "academic", label: t("filterAcademic") },
              { id: "events", label: t("filterEvents") },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  filter === tab.id
                    ? "bg-brand-500 text-white"
                    : "bg-white border border-brand-200 text-brand-900 hover:bg-brand-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-brand-300 p-12 text-center space-y-3">
            <p className="text-sm font-semibold text-brand-900">
              অ্যাডমিন প্যানেল থেকে ক্যাম্পাস ও অনুষ্ঠানের ছবি আপলোড করলে এখানে প্রদর্শিত হবে।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.map((p) => (
              <div
                key={p.id}
                onClick={() => setLightboxItem(p)}
                className="group rounded-2xl overflow-hidden bg-white border border-brand-200 shadow-xs cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-brand-100">
                  <img
                    src={p.url}
                    alt={p.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-3.5">
                  <p className="text-sm font-bold text-brand-900 truncate">{p.title}</p>
                  <span className="text-[11px] text-brand-600">{p.category}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Photo Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div className="text-center space-y-3 max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightboxItem.url}
              alt={lightboxItem.title}
              className="max-h-[78vh] mx-auto rounded-2xl shadow-2xl"
            />
            <p className="text-white text-base font-bold">{lightboxItem.title}</p>
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="px-5 py-2 rounded-xl bg-white/20 text-white text-xs font-semibold cursor-pointer"
            >
              বন্ধ করুন ✕
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
