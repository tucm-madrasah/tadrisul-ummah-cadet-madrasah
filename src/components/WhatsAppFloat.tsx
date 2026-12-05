import React from "react";
import { MADRASAH_DATA } from "@/data/madrasah-data";

export default function WhatsAppFloat() {
  return (
    <a
      href={`https://wa.me/${MADRASAH_DATA.contact.whatsappNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Chat"
      className="fixed bottom-5 end-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-lg transition no-print"
    >
      <span>WhatsApp</span>
    </a>
  );
}
