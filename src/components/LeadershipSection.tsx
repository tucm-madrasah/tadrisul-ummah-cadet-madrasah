"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { MADRASAH_DATA } from "@/data/madrasah-data";

export default function LeadershipSection({
  chairmanPhoto = null,
  principalPhoto = null,
}: {
  chairmanPhoto?: string | null;
  principalPhoto?: string | null;
}) {
  const { locale, t } = useLanguage();
  const [modalLeader, setModalLeader] = useState<"chairman" | "principal" | null>(null);

  return (
    <section className="py-16 px-4 bg-surface-cream border-y border-brand-200">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-900">
            {t("leadershipHeading")}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {(["chairman", "principal"] as const).map((key) => {
            const leader = MADRASAH_DATA.leadership[key];
            const photo = key === "chairman" ? chairmanPhoto : principalPhoto;

            return (
              <div
                key={key}
                className="bg-white rounded-2xl p-6 sm:p-8 border border-brand-200 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-4 pb-5 border-b border-brand-100">
                    {photo ? (
                      <img
                        src={photo}
                        alt={leader.name.en}
                        className="w-20 h-20 rounded-2xl object-cover border-2 border-brand-300 shrink-0"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-2xl bg-brand-100 border border-brand-300 flex items-center justify-center text-brand-600 text-xs font-bold text-center p-2 shrink-0">
                        Admin Photo
                      </div>
                    )}
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded bg-brand-100 text-brand-800 text-xs font-bold mb-1">
                        {leader.role[locale]}
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold text-brand-900">
                        {leader.name[locale]}
                      </h3>
                      <p className="text-xs text-brand-600 mt-0.5">{leader.qual[locale]}</p>
                    </div>
                  </div>
                  <p className="text-sm text-brand-800 leading-relaxed mt-5 line-clamp-5">
                    “{leader.msg[locale]}”
                  </p>
                </div>

                <div className="pt-5 mt-5 border-t border-brand-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setModalLeader(key)}
                    className="text-xs sm:text-sm font-bold text-brand-600 hover:underline cursor-pointer"
                  >
                    {t("readFullSpeech")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Speech Modal */}
      {modalLeader && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalLeader(null)}
        >
          <div
            className="bg-white rounded-2xl p-6 sm:p-8 border border-brand-200 max-w-3xl w-full max-h-[85vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-brand-100">
              <div>
                <span className="text-xs font-bold text-brand-600">
                  {MADRASAH_DATA.leadership[modalLeader].role[locale]}
                </span>
                <h3 className="text-xl font-bold text-brand-900">
                  {MADRASAH_DATA.leadership[modalLeader].name[locale]}
                </h3>
                <p className="text-xs text-brand-600 mt-1">
                  {MADRASAH_DATA.leadership[modalLeader].qual[locale]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalLeader(null)}
                aria-label="Close Modal"
                className="p-2 rounded-lg bg-brand-50 text-brand-900 font-bold cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm sm:text-base text-brand-900 leading-relaxed whitespace-pre-line">
              {MADRASAH_DATA.leadership[modalLeader].msg[locale]}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
